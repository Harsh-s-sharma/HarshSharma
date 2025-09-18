// Optimized main.js for better FID

// Critical functions for immediate user interaction
window.initializeCriticalFeatures = function() {
    // Early navigation setup
    setupNavigation();
    // Early form handlers
    setupFormInteraction();
    // Critical UI elements
    setupThemeToggle();
};

// Navigation setup (critical for UX)
function setupNavigation() {
    // Smooth Scroll - high priority
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        }, { passive: false });
    });
}

// Early form interaction setup
function setupFormInteraction() {
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmit, { passive: false });
    }
}

// Optimized form submission
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const submitButton = e.target.querySelector('button[type="submit"]');
    const originalText = submitButton.innerHTML;
    
    try {
        submitButton.disabled = true;
        submitButton.innerHTML = `
            <span class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
            <span class="ms-2">Sending...</span>
        `;
        
        // Simulated form submission - replace with actual logic
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        submitButton.innerHTML = `
            <i class="fas fa-check"></i>
            <span class="ms-2">Message Sent!</span>
        `;
        e.target.reset();
        
        setTimeout(() => {
            submitButton.disabled = false;
            submitButton.innerHTML = originalText;
        }, 2000);
        
    } catch (error) {
        console.error('Form submission error:', error);
        submitButton.innerHTML = `
            <i class="fas fa-exclamation-triangle"></i>
            <span class="ms-2">Error! Try Again</span>
        `;
        
        setTimeout(() => {
            submitButton.disabled = false;
            submitButton.innerHTML = originalText;
        }, 2000);
    }
}

// Theme Toggle - high priority UX feature
function setupThemeToggle() {
    const themeToggle = document.getElementById('themeToggle');
    const body = document.body;
    const prefersDarkScheme = window.matchMedia('(prefers-color-scheme: dark)');

    // Initialize theme immediately
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        body.classList.toggle('dark-theme', savedTheme === 'dark');
        updateThemeIcon();
    } else if (prefersDarkScheme.matches) {
        body.classList.add('dark-theme');
        updateThemeIcon();
    }

    function updateThemeIcon() {
        const icon = themeToggle?.querySelector('i');
        if (icon) {
            icon.classList.toggle('fa-moon', !body.classList.contains('dark-theme'));
            icon.classList.toggle('fa-sun', body.classList.contains('dark-theme'));
        }
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', (e) => {
            e.preventDefault();
            body.classList.toggle('dark-theme');
            localStorage.setItem('theme', body.classList.contains('dark-theme') ? 'dark' : 'light');
            updateThemeIcon();
        }, { passive: false });
    }
}

// Defer non-critical functionality
function initializeNonCriticalFeatures() {
    // Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');
    if (navbar) {
        window.addEventListener('scroll', () => {
            navbar.classList.toggle('scrolled', window.scrollY > 50);
        }, { passive: true });
    }

    // Active Navigation Link
    function updateActiveNavLink() {
        const sections = document.querySelectorAll('section[id]');
        const navLinks = document.querySelectorAll('.nav-link');
        
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop - 100;
            if (window.scrollY >= sectionTop) {
                current = section.getAttribute('id');
            }
        });

        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${current}`) {
                link.classList.add('active');
            }
        });
    }

    window.addEventListener('scroll', updateActiveNavLink, { passive: true });
    window.addEventListener('load', updateActiveNavLink);

    // Admin Panel Functions (if needed)
    initializeAdminPanel();
    
    // Initialize blog module (deferred)
    import('./blog.js')
        .then(module => {
            module.initializeBlog();
        })
        .catch(error => {
            console.error('Error initializing blog:', error);
        });
}



// Admin Panel Functions
function initializeAdminPanel() {
    const adminForm = document.getElementById('contentForm');
    if (adminForm) {
        loadAdminContent();
        adminForm.addEventListener('submit', handleAdminFormSubmit);
    }
}

async function loadAdminContent() {
    try {
        const db = getFirestore();
        const contentRef = doc(db, 'content', 'homepage');
        const contentSnap = await getDoc(contentRef);
        
        if (contentSnap.exists()) {
            const data = contentSnap.data();
            document.querySelector('[name="heroContent"]').value = data.heroContent || '';
            document.querySelector('[name="aboutContent"]').value = data.aboutContent || '';
        }
    } catch (error) {
        console.error('Error loading admin content:', error);
        alert('Failed to load content. Please try again.');
    }
}

async function handleAdminFormSubmit(e) {
    e.preventDefault();
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    
    try {
        const formData = new FormData(e.target);
        const data = {
            heroContent: formData.get('heroContent'),
            aboutContent: formData.get('aboutContent'),
            updatedAt: serverTimestamp()
        };
        
        const db = getFirestore();
        await setDoc(doc(db, 'content', 'homepage'), data);
        
        // Update the page content
        updatePageContent(data);
        
        alert('Content updated successfully!');
    } catch (error) {
        console.error('Error updating content:', error);
        alert('Failed to update content. Please try again.');
    } finally {
        submitBtn.disabled = false;
    }
}

function updatePageContent(data) {
    // Update hero section
    const heroContent = document.querySelector('.hero-content p.lead');
    if (heroContent && data.heroContent) {
        heroContent.textContent = data.heroContent;
    }
    
    // Update about section
    const aboutContent = document.querySelector('#about p');
    if (aboutContent && data.aboutContent) {
        aboutContent.textContent = data.aboutContent;
    }
}

// Initialize on DOM ready for critical features
document.addEventListener('DOMContentLoaded', () => {
    // Critical initialization
    if (typeof window.initializeCriticalFeatures === 'function') {
        window.initializeCriticalFeatures();
    }
});

// Initialize non-critical features after load
window.addEventListener('load', () => {
    // Defer non-critical features by 100ms to improve FID
    setTimeout(initializeNonCriticalFeatures, 100);
});