// Admin Panel Functionality
import { getFirestore, doc, getDoc, setDoc, collection, query, orderBy, onSnapshot } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";

let experienceCounter = 0;
let skillCounter = 0;

// Load admin panel content
export async function loadAdminPanel() {
    try {
        const response = await fetch('admin-panel.html');
        const html = await response.text();
        document.getElementById('adminPanelContent').innerHTML = html;
        
        // Initialize components
        initializeAdminForms();
        loadExistingContent();
        setupEventListeners();
    } catch (error) {
        console.error('Error loading admin panel:', error);
        alert('Failed to load admin panel. Please try again.');
    }
}

// Initialize admin forms
function initializeAdminForms() {
    const contentForm = document.getElementById('contentForm');
    const settingsForm = document.getElementById('settingsForm');
    
    if (contentForm) {
        contentForm.addEventListener('submit', handleContentFormSubmit);
    }
    
    if (settingsForm) {
        settingsForm.addEventListener('submit', handleSettingsFormSubmit);
    }
}

// Load existing content
async function loadExistingContent() {
    try {
        const db = getFirestore();
        
        // Load homepage content
        const contentDoc = await getDoc(doc(db, 'content', 'homepage'));
        if (contentDoc.exists()) {
            const data = contentDoc.data();
            populateContentForm(data);
        }
        
        // Load site settings
        const settingsDoc = await getDoc(doc(db, 'settings', 'site'));
        if (settingsDoc.exists()) {
            const data = settingsDoc.data();
            populateSettingsForm(data);
        }
        
        // Load blog posts
        setupBlogList();
        
    } catch (error) {
        console.error('Error loading content:', error);
        alert('Failed to load existing content. Please try again.');
    }
}

// Populate content form
function populateContentForm(data) {
    // Hero section
    document.querySelector('[name="heroTitle"]').value = data.heroTitle || '';
    document.querySelector('[name="heroSubtitle"]').value = data.heroSubtitle || '';
    document.querySelector('[name="heroContent"]').value = data.heroContent || '';
    
    // About section
    document.querySelector('[name="aboutContent"]').value = data.aboutContent || '';
    
    // Experience items
    if (data.experience && Array.isArray(data.experience)) {
        data.experience.forEach(exp => addExperience(exp));
    }
    
    // Skills
    if (data.skills && Array.isArray(data.skills)) {
        data.skills.forEach(skill => addSkill(skill));
    }
}

// Populate settings form
function populateSettingsForm(data) {
    document.querySelector('[name="siteTitle"]').value = data.siteTitle || '';
    document.querySelector('[name="metaDescription"]').value = data.metaDescription || '';
    document.querySelector('[name="linkedinUrl"]').value = data.socialLinks?.linkedin || '';
    document.querySelector('[name="githubUrl"]').value = data.socialLinks?.github || '';
    document.querySelector('[name="twitterUrl"]').value = data.socialLinks?.twitter || '';
}

// Handle content form submission
async function handleContentFormSubmit(e) {
    e.preventDefault();
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    
    try {
        const formData = new FormData(e.target);
        const data = {
            heroTitle: formData.get('heroTitle'),
            heroSubtitle: formData.get('heroSubtitle'),
            heroContent: formData.get('heroContent'),
            aboutContent: formData.get('aboutContent'),
            experience: getExperienceData(),
            skills: getSkillsData(),
            updatedAt: new Date()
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

// Handle settings form submission
async function handleSettingsFormSubmit(e) {
    e.preventDefault();
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    
    try {
        const formData = new FormData(e.target);
        const data = {
            siteTitle: formData.get('siteTitle'),
            metaDescription: formData.get('metaDescription'),
            socialLinks: {
                linkedin: formData.get('linkedinUrl'),
                github: formData.get('githubUrl'),
                twitter: formData.get('twitterUrl')
            },
            updatedAt: new Date()
        };
        
        const db = getFirestore();
        await setDoc(doc(db, 'settings', 'site'), data);
        
        // Update the page settings
        updatePageSettings(data);
        
        alert('Settings updated successfully!');
    } catch (error) {
        console.error('Error updating settings:', error);
        alert('Failed to update settings. Please try again.');
    } finally {
        submitBtn.disabled = false;
    }
}

// Experience management
export function addExperience(data = null) {
    const template = document.getElementById('experienceTemplate');
    const container = document.getElementById('experienceList');
    
    if (template && container) {
        const clone = template.content.cloneNode(true);
        const index = experienceCounter++;
        
        // Replace {index} placeholder in names
        clone.querySelectorAll('[name*="{index}"]').forEach(input => {
            input.name = input.name.replace('{index}', index);
        });
        
        // Populate data if provided
        if (data) {
            clone.querySelector('[name$="[title]"]').value = data.title;
            clone.querySelector('[name$="[company]"]').value = data.company;
            clone.querySelector('[name$="[period]"]').value = data.period;
            clone.querySelector('[name$="[location]"]').value = data.location;
            clone.querySelector('[name$="[description]"]').value = data.description;
            clone.querySelector('[name$="[tags]"]').value = data.tags.join(', ');
        }
        
        container.appendChild(clone);
    }
}

export function removeExperience(button) {
    const item = button.closest('.experience-item');
    if (item && confirm('Are you sure you want to remove this experience?')) {
        item.remove();
    }
}

// Skills management
export function addSkill(data = null) {
    const template = document.getElementById('skillTemplate');
    const container = document.getElementById('skillsList');
    
    if (template && container) {
        const clone = template.content.cloneNode(true);
        const index = skillCounter++;
        
        // Replace {index} placeholder in names
        clone.querySelectorAll('[name*="{index}"]').forEach(input => {
            input.name = input.name.replace('{index}', index);
        });
        
        // Populate data if provided
        if (data) {
            clone.querySelector('[name$="[name]"]').value = data.name;
            clone.querySelector('[name$="[icon]"]').value = data.icon;
        }
        
        container.appendChild(clone);
    }
}

export function removeSkill(button) {
    const item = button.closest('.skill-item');
    if (item && confirm('Are you sure you want to remove this skill?')) {
        item.remove();
    }
}

// Get form data helpers
function getExperienceData() {
    const items = document.querySelectorAll('.experience-item');
    return Array.from(items).map(item => ({
        title: item.querySelector('[name$="[title]"]').value,
        company: item.querySelector('[name$="[company]"]').value,
        period: item.querySelector('[name$="[period]"]').value,
        location: item.querySelector('[name$="[location]"]').value,
        description: item.querySelector('[name$="[description]"]').value,
        tags: item.querySelector('[name$="[tags]"]').value.split(',').map(tag => tag.trim()).filter(Boolean)
    }));
}

function getSkillsData() {
    const items = document.querySelectorAll('.skill-item');
    return Array.from(items).map(item => ({
        name: item.querySelector('[name$="[name]"]').value,
        icon: item.querySelector('[name$="[icon]"]').value
    }));
}

// Blog management
function setupBlogList() {
    const blogList = document.getElementById('blogList');
    if (!blogList) return;
    
    const db = getFirestore();
    const q = query(collection(db, 'blogs'), orderBy('uploadedDate', 'desc'));
    
    onSnapshot(q, snapshot => {
        const posts = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
        }));
        
        renderBlogList(posts);
    });
}

function renderBlogList(posts) {
    const blogList = document.getElementById('blogList');
    if (!blogList) return;
    
    blogList.innerHTML = posts.map(post => `
        <div class="admin-list-item">
            <div class="d-flex justify-content-between align-items-start">
                <div>
                    <h6 class="mb-1">${post.title}</h6>
                    <p class="text-muted mb-2 small">
                        ${new Date(post.uploadedDate.seconds * 1000).toLocaleDateString()}
                    </p>
                </div>
                <div class="btn-group">
                    <button class="btn btn-sm btn-outline-primary" onclick="editBlogPost('${post.id}')">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteBlogPost('${post.id}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('') || '<p class="text-muted">No blog posts yet.</p>';
}

// Event listeners
function setupEventListeners() {
    // Add any additional event listeners here
    window.addExperience = addExperience;
    window.removeExperience = removeExperience;
    window.addSkill = addSkill;
    window.removeSkill = removeSkill;
} 