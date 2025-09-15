document.addEventListener('DOMContentLoaded', function() {
    fetch('/assets/data/projects.json')
        .then(response => response.json())
        .then(data => {
            renderProjects(data);
            setupFilters(data);
        })
        .catch(error => console.error('Error loading projects:', error));
});

function renderProjects(projects) {
    const projectsContainer = document.querySelector('#projectsContainer');
    projectsContainer.innerHTML = ''; // Clear existing content

    projects.forEach(project => {
        const projectCard = document.createElement('div');
        projectCard.className = 'col-md-6 project-card';
        projectCard.setAttribute('data-tags', project.tags.join(','));

        projectCard.innerHTML = `
            <div class="card h-100 border-0 shadow-sm">
                <div class="card-body">
                    <div class="d-flex justify-content-between align-items-center mb-3">
                        <h3 class="h5 text-primary mb-0">${project.title}</h3>
                        <span class="badge bg-success-soft">${project.status}</span>
                    </div>
                    <div class="project-meta text-muted mb-3">
                        <span class="me-3">
                            <i class="bx bx-building-house me-1"></i>${project.company}
                        </span>
                        ${project.date ? `<span><i class="bx bx-calendar me-1"></i>${project.date}</span>` : ''}
                    </div>
                    <p class="card-text">${project.description}</p>
                    <div class="mt-3">
                        ${project.tags.map(tag => `<span class="badge bg-light text-dark me-2">${tag}</span>`).join('')}
                    </div>
                </div>
            </div>
        `;

        projectsContainer.appendChild(projectCard);
    });
}

function setupFilters(projects) {
    const filterButtons = document.querySelectorAll('.filter-btn');
    filterButtons.forEach(button => {
        button.addEventListener('click', () => {
            const filter = button.getAttribute('data-filter');
            filterProjects(filter, projects);
        });
    });
}

function filterProjects(filter, projects) {
    const projectsContainer = document.querySelector('#projectsContainer');
    projectsContainer.innerHTML = ''; // Clear existing content

    const filteredProjects = filter === 'all' ? projects : projects.filter(project => project.tags.includes(filter));
    renderProjects(filteredProjects);
}