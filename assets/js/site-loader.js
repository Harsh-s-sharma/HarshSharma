class SiteLoader {
    constructor() {
        this.data = null;
        this.sections = new Map();
        this.dataLoaded = false; // Flag to check if data is already loaded
        
        // Use requestIdleCallback for non-critical initialization
        if (window.requestIdleCallback) {
            requestIdleCallback(() => this.init());
        } else {
            // Fallback to setTimeout with a small delay
            setTimeout(() => this.init(), 1);
        }
    }

    async init() {
        try {
            if (!this.dataLoaded) { // Check if data is already loaded
                await this.loadData();
                this.dataLoaded = true; // Set flag to true after loading data
            }
            // Initialize sections without waiting
            this.initializeSections();
            // Use requestAnimationFrame for rendering to avoid blocking the main thread
            requestAnimationFrame(() => this.renderAllSections());
        } catch (error) {
            console.error('Site initialization error:', error);
            this.handleError(error);
        }
    }

    async loadData() {
        try {
            // Add cache control for better performance
            const response = await fetch('/data/profile.json', {
                headers: {
                    'Accept': 'application/json'
                },
                // Use cache-first strategy for better performance
                cache: 'default'
            });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            this.data = await response.json();
            // Validate data in a non-blocking way
            setTimeout(() => this.validateData(), 0);
            return this.data;
        } catch (error) {
            console.error('Data loading error:', error);
            throw error;
        }
    }

    // Fixed syntax errors in method definitions
    validateData() {
        const requiredSections = ['navigation', 'header'];
        for (const section of requiredSections) {
            if (!this.data?.[section]) {
                throw new Error(`Missing required section: ${section}`);
            }
        }
    }

    async initializeSections() {
        this.sections.set('navigation', {
            selector: '.navbar-nav',
            render: this.renderNavigation.bind(this)
        });
        this.sections.set('header', {
            selector: '#profileHeader',
            render: this.renderHeader.bind(this)
        });
    }

    renderAllSections() {
        // Convert sections to array for chunked rendering
        const sectionsArray = Array.from(this.sections.entries());
        
        // Render sections in chunks to avoid blocking the main thread
        const chunkSize = 2; // Process 2 sections at a time
        let currentIndex = 0;
        
        const renderChunk = () => {
            const chunk = sectionsArray.slice(currentIndex, currentIndex + chunkSize);
            
            if (chunk.length === 0) return; // All chunks processed
            
            chunk.forEach(([key, section]) => {
                try {
                    section.render();
                } catch (error) {
                    console.error(`Error rendering ${key}:`, error);
                    this.handleSectionError(key, error);
                }
            });
            
            currentIndex += chunkSize;
            
            // Schedule next chunk using requestAnimationFrame
            if (currentIndex < sectionsArray.length) {
                requestAnimationFrame(renderChunk);
            }
        };
        
        // Start rendering chunks
        requestAnimationFrame(renderChunk);
    }

    renderNavigation() 
    {
        const navLinks = document.querySelector('.navbar-nav');
        if (!navLinks || !this.data?.navigation?.links) {
            throw new Error('Navigation elements not found');
        }
        
        const sanitizedLinks = this.data.navigation.links.map(link => ({
            href: this.sanitizeUrl(link.href),
            text: this.sanitizeText(link.text)
        }));

        navLinks.innerHTML = sanitizedLinks
            .map(link => `
                <li class="nav-item">
                    <a class="nav-link" href="${link.href}">${link.text}</a>
                </li>
            `).join('');
    }

    renderHeader() 
    {
        const headerElement = document.getElementById('profileHeader');
        if (!headerElement || !this.data?.header) {
            throw new Error('Header elements not found');
        }

        const header = this.data.header;
        const sanitizedHeader = {
            name: this.sanitizeText(header.name),
            title: this.sanitizeText(header.title),
            location: {
                city: this.sanitizeText(header.location.city),
                state: this.sanitizeText(header.location.state),
                country: this.sanitizeText(header.location.country)
            }
        };

        headerElement.innerHTML = `
            <div class="header-content py-5">
                <h1 class="display-4 mb-4 animate__animated animate__fadeIn">${sanitizedHeader.name}</h1>
                <p class="lead mb-4 animate__animated animate__fadeIn animate__delay-1s">${sanitizedHeader.title}</p>
                <p class="fs-5 mb-5 animate__animated animate__fadeIn animate__delay-2s">
                    <i class="bx bx-map-pin me-2"></i>${sanitizedHeader.location.city}, ${sanitizedHeader.location.state}, ${sanitizedHeader.location.country}
                </p>
                <div class="cta-buttons d-flex flex-wrap gap-3 justify-content-center">
                    ${this.renderContactButtons(header.contact)}
                </div>
            </div>
        `;
    }

    renderContactButtons(contact) 
    {
        if (!contact) return '';
        
        const buttons = [
            {
                href: `tel:${this.sanitizeText(contact.phone)}`,
                icon: 'bx-phone',
                text: 'Call Me'
            },
            {
                href: this.sanitizeUrl(contact.linkedin),
                icon: 'bxl-linkedin',
                text: 'LinkedIn',
                external: true
            },
            {
                href: `mailto:${this.sanitizeText(contact.email)}`,
                icon: 'bx-envelope',
                text: 'Email'
            },
            {
                href: this.sanitizeUrl(contact.github),
                icon: 'bxl-github',
                text: 'GitHub',
                external: true
            }
        ];

        return buttons
            .map(button => `
                <a href="${button.href}" 
                   class="btn btn-primary btn-lg"
                   ${button.external ? 'target="_blank" rel="noopener noreferrer"' : ''}>
                    <i class="bx ${button.icon} me-2"></i>${button.text}
                </a>
            `).join('');
    }

    sanitizeText(text) 
    {
        if (!text) return '';
        return text
            .replace(/[<>]/g, '')
            .trim();
    }

    sanitizeUrl(url) 
    {
        if (!url) return '#';
        try {
            new URL(url);
            return url;
        } catch {
            return '#';
        }
    }

    handleError(error) 
    {
        console.error('Critical error:', error);
        this.showErrorState(error);
    }

    handleSectionError(sectionName, error) 
    {
        const element = document.querySelector(this.sections.get(sectionName).selector);
        if (element) {
            element.innerHTML = this.getErrorHTML(`Error in ${sectionName}: ${error.message}`);
        }
    }

    showErrorState(error) 
    {
        const errorHTML = this.getErrorHTML(error?.message || 'Unknown error occurred');
        
        const sections = [
            'profileHeader', 
            'aboutContent', 
            'experienceContent',
            'projectsContent',
            'skillsContent',
            'educationContent',
            'certificatesContent',
            'faqContent'
        ];

        sections.forEach(id => {
            const element = document.getElementById(id);
            if (element) {
                element.innerHTML = errorHTML;
            }
        });
    }

    getErrorHTML(message) 
    {
        return `
            <div class="alert alert-danger" role="alert">
                <h4 class="alert-heading">Unable to load profile data</h4>
                <p>Error: ${this.sanitizeText(message)}</p>
                <hr>
                <p class="mb-0">
                    <button class="btn btn-outline-danger" onclick="location.reload()">
                        <i class="bx bx-refresh me-2"></i>Retry Loading
                    </button>
                </p>
            </div>
        `;
    }
} // End of SiteLoader class

export { SiteLoader };
// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new SiteLoader();
}
);
