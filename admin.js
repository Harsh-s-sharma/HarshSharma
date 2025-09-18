// Firebase Admin Functions
import { getFirestore, doc, getDoc, setDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";

// Admin Authentication
let isAdmin = false;

export async function checkAdminAuth() {
    try {
        // Get admin status from localStorage first
        isAdmin = localStorage.getItem('isAdmin') === 'true';
        
        if (!isAdmin) {
            const adminPanel = document.getElementById('adminPanel');
            if (adminPanel) {
                adminPanel.style.display = 'none';
            }
        }
        
        return isAdmin;
    } catch (error) {
        console.error('Admin auth check failed:', error);
        return false;
    }
}

export async function adminLogin(password) {
    try {
        // This is a simple example. In production, use proper authentication
        if (password === 'admin123') { // Replace with secure authentication
            isAdmin = true;
            localStorage.setItem('isAdmin', 'true');
            showAdminPanel();
            return true;
        }
        return false;
    } catch (error) {
        console.error('Admin login failed:', error);
        return false;
    }
}

export function adminLogout() {
    isAdmin = false;
    localStorage.removeItem('isAdmin');
    hideAdminPanel();
}

function showAdminPanel() {
    const adminPanel = document.getElementById('adminPanel');
    if (adminPanel) {
        adminPanel.style.display = 'block';
    }
}

function hideAdminPanel() {
    const adminPanel = document.getElementById('adminPanel');
    if (adminPanel) {
        adminPanel.style.display = 'none';
    }
}

// Content Management Functions
export async function updateHomeContent(data) {
    if (!isAdmin) {
        throw new Error('Unauthorized access');
    }

    try {
        const db = getFirestore();
        await setDoc(doc(db, 'content', 'homepage'), {
            ...data,
            updatedAt: serverTimestamp()
        });
        
        // Update UI
        updateUIContent(data);
        return true;
    } catch (error) {
        console.error('Failed to update content:', error);
        throw error;
    }
}

export async function getHomeContent() {
    try {
        const db = getFirestore();
        const docRef = doc(db, 'content', 'homepage');
        const docSnap = await getDoc(docRef);
        
        if (docSnap.exists()) {
            return docSnap.data();
        }
        return null;
    } catch (error) {
        console.error('Failed to get content:', error);
        throw error;
    }
}

function updateUIContent(data) {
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
    
    // Update skills section if provided
    if (data.skills && Array.isArray(data.skills)) {
        const skillsContainer = document.querySelector('.skills-grid');
        if (skillsContainer) {
            skillsContainer.innerHTML = data.skills.map(skill => `
                <div class="skill-tag">
                    <a href="#" class="skill-link">
                        <i class='bx ${skill.icon || 'bx-code'} me-2'></i>${skill.name}
                    </a>
                </div>
            `).join('');
        }
    }
    
    // Update experience section if provided
    if (data.experience && Array.isArray(data.experience)) {
        const experienceContainer = document.querySelector('.timeline');
        if (experienceContainer) {
            experienceContainer.innerHTML = data.experience.map(exp => `
                <div class="experience-card mb-4" data-aos="fade-up">
                    <div class="card border-0 shadow-sm">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-center mb-2">
                                <h3 class="h5 text-primary mb-0">${exp.title} - ${exp.company}</h3>
                                <span class="badge bg-${exp.current ? 'primary' : 'secondary'}-soft">
                                    ${exp.current ? 'Present' : 'Past'}
                                </span>
                            </div>
                            <p class="text-muted mb-3">
                                <i class="bx bx-map-pin me-2"></i>${exp.location}
                                <span class="mx-2">|</span>
                                <i class="bx bx-calendar me-2"></i>${exp.period}
                            </p>
                            <p class="card-text">${exp.description}</p>
                            <div class="mt-3">
                                ${exp.tags.map(tag => `
                                    <span class="badge bg-light text-dark me-2">${tag}</span>
                                `).join('')}
                            </div>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    }
    
    // Update SEO meta tags if provided
    if (data.metaTitle) {
        document.title = data.metaTitle;
        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle) ogTitle.content = data.metaTitle;
    }
    
    if (data.metaDescription) {
        const metaDescription = document.querySelector('meta[name="description"]');
        const ogDescription = document.querySelector('meta[property="og:description"]');
        if (metaDescription) metaDescription.content = data.metaDescription;
        if (ogDescription) ogDescription.content = data.metaDescription;
    }
    
    if (data.metaKeywords) {
        const metaKeywords = document.querySelector('meta[name="keywords"]');
        if (metaKeywords) metaKeywords.content = data.metaKeywords;
    }
}

// Initialize admin features
document.addEventListener('DOMContentLoaded', async () => {
    await checkAdminAuth();
    
    // Setup admin login form
    const loginForm = document.getElementById('adminLoginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const password = loginForm.querySelector('input[type="password"]').value;
            const success = await adminLogin(password);
            
            if (success) {
                const modal = bootstrap.Modal.getInstance(document.getElementById('adminLoginModal'));
                if (modal) {
                    modal.hide();
                }
            } else {
                alert('Invalid admin credentials');
            }
        });
    }
    
    // Setup admin logout
    const logoutBtn = document.getElementById('adminLogout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            adminLogout();
        });
    }
    
    // SEO Optimization: Add performance monitoring
    if ('performance' in window) {
        window.addEventListener('load', () => {
            setTimeout(() => {
                const perfData = performance.getEntriesByType('navigation')[0];
                console.log('Page Load Time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
            }, 0);
        });
    }
});                const modal = bootstrap.Modal.getInstance(document.getElementById('adminLoginModal'));
                if (modal) {
                    modal.hide();
                }
            } else {
                alert('Invalid admin credentials');
            }
        });
    }
    
    // Setup admin logout
    const logoutBtn = document.getElementById('adminLogout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            adminLogout();
        });
    }
    
    // SEO Optimization: Add performance monitoring
    if ('performance' in window) {
        window.addEventListener('load', () => {
            setTimeout(() => {
                const perfData = performance.getEntriesByType('navigation')[0];
                console.log('Page Load Time:', perfData.loadEventEnd - perfData.loadEventStart, 'ms');
            }, 0);
        });
    }
});