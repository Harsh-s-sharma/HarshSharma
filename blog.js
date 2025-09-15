import { getFirestore, collection, query, orderBy, limit, onSnapshot } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";

// Initialize blog functionality
export function initializeBlog() {
    loadBlogPosts();
}

// Load blog posts
function loadBlogPosts() {
    const blogContainer = document.getElementById('blogPosts');
    if (!blogContainer) return;

    const db = getFirestore();
    const q = query(
        collection(db, 'blogs'),
        orderBy('uploadedDate', 'desc'),
        limit(6)
    );

    onSnapshot(q, 
        (snapshot) => {
            if (snapshot.empty) {
                blogContainer.innerHTML = `
                    <div class="col-12 text-center">
                        <p class="text-muted">No blog posts available yet.</p>
                    </div>
                `;
                return;
            }

            const posts = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            renderBlogPosts(posts);
        },
        (error) => {
            console.error("Error loading blog posts:", error);
            blogContainer.innerHTML = `
                <div class="col-12">
                    <div class="alert alert-danger" role="alert">
                        <h4 class="alert-heading">Error Loading Posts</h4>
                        <p>Unable to load blog posts. Please try again later.</p>
                    </div>
                </div>
            `;
        }
    );
}

// Render blog posts
function renderBlogPosts(posts) {
    const blogContainer = document.getElementById('blogPosts');
    if (!blogContainer) return;

    blogContainer.innerHTML = posts.map(post => `
        <div class="col-md-6 col-lg-4">
            <article class="card h-100 blog-card shadow-sm">
                <div class="position-relative">
                    // Update the placeholder reference on line 45:
                    <img src="${post.imageUrl || '/assets/img/profile.webp'}" 
                         class="card-img-top" 
                         alt="${escapeHtml(post.title)}"
                         onerror="this.src='/assets/img/profile.webp'">
                    ${post.category ? `
                        <span class="badge bg-primary position-absolute top-0 end-0 m-3">
                            ${escapeHtml(post.category)}
                        </span>
                    ` : ''}
                </div>
                <div class="card-body">
                    <div class="d-flex align-items-center text-muted mb-3">
                        <small>
                            <i class="far fa-calendar me-1"></i>
                            ${formatDate(post.uploadedDate)}
                        </small>
                        <small class="ms-3">
                            <i class="far fa-clock me-1"></i>
                            ${post.readTime || '5 min read'}
                        </small>
                    </div>
                    <h3 class="card-title h5 mb-3">
                        ${escapeHtml(post.title)}
                    </h3>
                    <p class="card-text text-muted">
                        ${truncateText(post.description || '', 120)}
                    </p>
                </div>
                <div class="card-footer bg-transparent border-0 pt-0">
                    <a href="/blog/${post.id}" class="btn btn-link text-primary p-0">
                        Read More <i class="fas fa-arrow-right ms-2"></i>
                    </a>
                </div>
            </article>
        </div>
    `).join('');
}

// Utility functions
function formatDate(timestamp) {
    if (!timestamp) return 'Date unavailable';
    try {
        return new Date(timestamp.seconds * 1000).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    } catch (error) {
        console.error('Date formatting error:', error);
        return 'Date unavailable';
    }
}

function truncateText(text, maxLength) {
    if (!text) return '';
    return text.length > maxLength ? 
           text.substring(0, maxLength) + '...' : 
           text;
}

function escapeHtml(unsafe) {
    if (!unsafe) return '';
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// Add blog-specific styles
const styles = `
.blog-card {
    transition: transform 0.3s ease, box-shadow 0.3s ease;
    border: none;
    overflow: hidden;
}

.blog-card:hover {
    transform: translateY(-5px);
    box-shadow: 0 0.5rem 1rem rgba(0,0,0,0.15) !important;
}

.blog-card .card-img-top {
    height: 200px;
    object-fit: cover;
    transition: transform 0.3s ease;
}

.blog-card:hover .card-img-top {
    transform: scale(1.05);
}

.blog-card .card-title {
    font-weight: 600;
    line-height: 1.4;
}

.blog-card .card-text {
    font-size: 0.95rem;
    line-height: 1.6;
}

.blog-card .btn-link {
    text-decoration: none;
    font-weight: 600;
    transition: transform 0.3s ease;
}

.blog-card .btn-link:hover {
    transform: translateX(5px);
}

/* Dark theme styles */
.dark-theme .blog-card {
    background-color: #2b3035;
    border-color: #495057;
}

.dark-theme .blog-card .card-title {
    color: #e9ecef;
}

.dark-theme .blog-card .card-text {
    color: #adb5bd;
}

.dark-theme .blog-card .card-footer {
    border-color: #495057;
}
`;

// Add styles to document
const styleSheet = document.createElement("style");
styleSheet.textContent = styles;
document.head.appendChild(styleSheet);