// Dynamic Sitemap Generator for Blog Posts
// This script generates a sitemap.xml file that includes all blog posts from Firebase with SEO-friendly URLs

import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js";
import { getFirestore, collection, getDocs } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-firestore.js";

// Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyCeqnstsolQ7ypJIlGiC0KvEv4pKk4JV7o",
    authDomain: "login-e8086.firebaseapp.com", 
    projectId: "login-e8086",
    storageBucket: "login-e8086.appspot.com",
    messagingSenderId: "13482086131",
    appId: "1:13482086131:web:31e8aad8911580e0083186",
    measurementId: "G-8VQ8ME6J88"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Function to create SEO-friendly URL slug
function createSlug(title) {
    return title.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

// Generate sitemap XML
async function generateSitemap() {
    try {
        // Get all blog posts
        const blogsSnapshot = await getDocs(collection(db, 'blogs'));
        const blogs = blogsSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        
        // Generate XML content
        let xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" 
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
        
<!-- Static pages -->
<url>
  <loc>https://harshsharmaqa.tech/</loc>
  <lastmod>${new Date().toISOString()}</lastmod>
  <changefreq>daily</changefreq>
  <priority>1.0</priority>
</url>
<url>
  <loc>https://harshsharmaqa.tech/blogs</loc>
  <lastmod>${new Date().toISOString()}</lastmod>
  <changefreq>weekly</changefreq>
  <priority>0.9</priority>
</url>
<url>
  <loc>https://harshsharmaqa.tech/about</loc>
  <lastmod>${new Date().toISOString()}</lastmod>
  <changefreq>monthly</changefreq>
  <priority>0.8</priority>
</url>
<url>
  <loc>https://harshsharmaqa.tech/contact</loc>
  <lastmod>${new Date().toISOString()}</lastmod>
  <changefreq>monthly</changefreq>
  <priority>0.7</priority>
</url>
<url>
  <loc>https://harshsharmaqa.tech/n8n</loc>
  <lastmod>${new Date().toISOString()}</lastmod>
  <changefreq>weekly</changefreq>
  <priority>0.8</priority>
</url>`;

        // Add blog posts to sitemap with SEO-friendly URLs
        blogs.forEach(blog => {
            const lastMod = blog.uploadedDate ? new Date(blog.uploadedDate).toISOString() : new Date().toISOString();
            const slug = createSlug(blog.title);
            xmlContent += `
<url>
  <loc>https://harshsharmaqa.tech/blog/${slug}.html</loc>
  <lastmod>${lastMod}</lastmod>
  <changefreq>monthly</changefreq>
  <priority>0.8</priority>
  ${blog.imageUrl ? `<image:image>
    <image:loc>${blog.imageUrl}</image:loc>
    <image:title><![CDATA[${blog.title}]]></image:title>
  </image:image>` : ''}
</url>`;
        });

        xmlContent += `
</urlset>`;

        // Save to sitemap.xml (this would typically be done server-side)
        console.log("Generated sitemap content:");
        console.log(xmlContent);
        
        return xmlContent;
    } catch (error) {
        console.error("Error generating sitemap:", error);
        return null;
    }
}

// Run the generator
generateSitemap();

export { generateSitemap };