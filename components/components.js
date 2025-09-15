// Function to inject HTML content into an element
function injectComponent(elementId, content) {
    const element = document.getElementById(elementId);
    if (element) {
        element.innerHTML = content;
    }
}

// Header component HTML
const headerHTML = `
<nav class="navbar navbar-expand-lg navbar-light bg-light">
    <div class="container">
        <a class="navbar-brand" href="/">Harsh Sharma</a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav"
                aria-controls="navbarNav" aria-expanded="false" aria-label="Toggle navigation">
            <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="navbarNav">
            <ul class="navbar-nav ms-auto">
                <li class="nav-item"><a class="nav-link" href="/#about">About</a></li>
                <li class="nav-item"><a class="nav-link" href="/#experience">Experience</a></li>
                <li class="nav-item"><a class="nav-link" href="/#projects">Projects</a></li>
                <li class="nav-item"><a class="nav-link" href="/#skills">Skills</a></li>
                <li class="nav-item"><a class="nav-link" href="/#education">Education</a></li>
                <li class="nav-item"><a class="nav-link" href="/#courses">Courses</a></li>
                <li class="nav-item"><a class="nav-link" href="/blogs">Blogs</a></li>
                <li class="nav-item"><a class="nav-link" href="/#contact">Contact</a></li>
            </ul>
        </div>
    </div>
</nav>
`;

// Footer component HTML
const footerHTML = `
<footer class="footer">
    <div class="container">
        <p>&copy; <span id="currentYear"></span> Harsh Sharma | <a href="mailto:harsh.sharma.sunil@gmail.com">Contact Me</a></p>
        <p>Designed with passion and precision.</p>
    </div>
</footer>
`;

// Function to load components
function loadComponents() {
    // Inject header
    injectComponent('header', headerHTML);
    
    // Inject footer
    injectComponent('footer', footerHTML);
    
    // Update the current year in the footer
    const yearSpan = document.getElementById('currentYear');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }
}

// Load components when the DOM is ready
document.addEventListener('DOMContentLoaded', loadComponents); 