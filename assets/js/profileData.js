let profileDataLoaded = false; // Flag to check if data is already loaded

async function loadProfileData() {
    if (profileDataLoaded) {
        return; // Exit if data is already loaded
    }

    try {
        const response = await fetch('/data/profile.json');
        const data = await response.json();
        renderProfile(data);
        profileDataLoaded = true; // Set flag to true after loading data
    } catch (error) {
        console.error('Error loading profile data:', error);
        showErrorState();
    }
}

function renderProfile(data) {
    // Add loading animation
    const loadingHTML = `
        <div class="loading-container">
            <div class="loading-spinner"></div>
            <p class="loading-text">Loading profile data...</p>
        </div>
    `;
    
    ['profileHeader', 'aboutContent', 'experienceContent'].forEach(id => {
        document.getElementById(id).innerHTML = loadingHTML;
    });

    // Add loading styles
    const style = document.createElement('style');
    style.textContent = `
        .loading-container {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            padding: 2rem;
        }
        .loading-spinner {
            width: 50px;
            height: 50px;
            border: 5px solid #f3f3f3;
            border-top: 5px solid #0d6efd;
            border-radius: 50%;
            animation: spin 1s linear infinite;
        }
        .loading-text {
            margin-top: 1rem;
            color: #6c757d;
            font-size: 1.1rem;
        }
        @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
        }
    `;
    document.head.appendChild(style);

    // Render content after brief delay to show loading animation
    setTimeout(() => {
        // Render Header
        document.getElementById('profileHeader').innerHTML = `
            <div class="header-content py-5">
                <h1 class="display-4 mb-4 animate__animated animate__fadeIn">${data.name}</h1>
                <p class="lead mb-4 animate__animated animate__fadeIn animate__delay-1s">${data.title}</p>
                <p class="fs-5 mb-5 animate__animated animate__fadeIn animate__delay-2s">
                    <i class="bx bx-map-pin me-2"></i>${data.location.city}, ${data.location.state}, ${data.location.country}
                </p>
                <div class="cta-buttons d-flex flex-wrap gap-3 justify-content-center animate__animated animate__fadeIn animate__delay-3s">
                    <a href="tel:${data.contact.phone}" class="btn btn-primary btn-lg px-4 py-2">
                        <i class="bx bx-phone me-2"></i>Call Me
                    </a>
                    <a href="${data.contact.linkedin}" class="btn btn-primary btn-lg px-4 py-2">
                        <i class="bx bxl-linkedin me-2"></i>LinkedIn
                    </a>
                    <a href="mailto:${data.contact.email}" class="btn btn-primary btn-lg px-4 py-2">
                        <i class="bx bx-envelope me-2"></i>Email
                    </a>
                    <a href="https://github.com/harshsharmaqa" class="btn btn-primary btn-lg px-4 py-2" target="_blank" rel="noopener noreferrer">
                        <i class='bx bxl-github me-2'></i>GitHub
                        <span class="badge bg-light text-primary ms-2">Profile</span>
                    </a>
                </div>
            </div>
        `;

        // Render About
        document.getElementById('aboutContent').innerHTML = `
            <h2>About Me</h2>
            <p>${data.about}</p>
        `;

        // Render Experience
        const experienceHTML = data.experience.map(job => `
            <div class="experience-card mb-4" data-aos="fade-up">
                <div class="card border-0 shadow-sm">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-center mb-2">
                            <h3 class="h5 text-primary mb-0">${job.title} - ${job.company}</h3>
                            <span class="badge bg-${job.status === 'current' ? 'primary' : 'secondary'}-soft">
                                ${job.period.end}
                            </span>
                        </div>
                        <p class="text-muted mb-3">
                            <i class="bx bx-map-pin me-2"></i>${job.location}
                            <span class="mx-2">|</span>
                            <i class="bx bx-calendar me-2"></i>${job.period.start} - ${job.period.end}
                        </p>
                        <p class="card-text">${job.description}</p>
                    </div>
                </div>
            </div>
        `).join('');
        
        document.getElementById('experienceContent').innerHTML = experienceHTML;
    }, 1000); // Show loader for 1 second
}

function showErrorState() {
    const errorMessage = `
        <div class="alert alert-danger" role="alert">
            <h4 class="alert-heading">Unable to load profile data</h4>
            <p>Please try refreshing the page. If the problem persists, contact support.</p>
        </div>
    `;
    ['profileHeader', 'aboutContent', 'experienceContent'].forEach(id => {
        document.getElementById(id).innerHTML = errorMessage;
    });
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', loadProfileData);