class NavigationLoader {
    constructor() {
        this.init();
    }

    async init() {
        try {
            const data = await this.fetchNavData();
            this.renderNavigation(data);
        } catch (error) {
            console.error('Navigation loading error:', error);
        }
    }

    async fetchNavData() {
        const response = await fetch('/assets/data/navigation.json');
        return await response.json();
    }

    renderNavigation(data) {
        const brand = document.querySelector('.navbar-brand');
        const navLinks = document.querySelector('.nav-links');

        // Render brand
        brand.innerHTML = `
            <i class="${data.brand.icon}"></i>
            <span class="sm:inline">${data.brand.name}</span>
        `;

        // Render navigation links
        navLinks.innerHTML = data.links.map(link => `
            <a class='${link.active ? 'text-blue-600 hover:text-blue-700' : 'text-gray-600 hover:text-blue-600'} 
                       transition-colors duration-300 flex items-center gap-2' 
               href='${link.link}'>
                <i class="${link.icon}"></i>
                <span class="hidden sm:inline">${link.name}</span>
            </a>
        `).join('');
    }
}