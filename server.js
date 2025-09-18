const express = require('express');
const helmet = require('helmet');
const compression = require('compression');
const path = require('path');

const app = express();

// Advanced compression
app.use(compression({
    level: 9,
    threshold: 0,
    filter: (req, res) => {
        if (req.headers['x-no-compression']) return false;
        return compression.filter(req, res);
    }
}));

// Enhanced Security Headers with performance
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'", "https://fonts.googleapis.com", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com", "https://unpkg.com"],
            fontSrc: ["'self'", "data:", "https://fonts.gstatic.com", "https://cdnjs.cloudflare.com", "https://cdn.jsdelivr.net"],
            scriptSrc: ["'self'", "'unsafe-inline'", "'unsafe-eval'", "https://cdn.jsdelivr.net", "https://www.googletagmanager.com", "https://cdn.tailwindcss.com", "https://www.gstatic.com", "https://cdnjs.cloudflare.com", "https://apis.google.com", "https://accounts.google.com", "https://www.google.com"],
            imgSrc: ["'self'", "data:", "https:", "blob:"],
            connectSrc: ["'self'", "https://www.google-analytics.com", "https://*.firebaseio.com", "https://firestore.googleapis.com", "https://accounts.google.com", "https://apis.google.com"],
            frameSrc: ["'self'", "https://accounts.google.com", "https://apis.google.com", "https://www.google.com"],
            scriptSrcAttr: ["'unsafe-inline'"],
            baseUri: ["'self'"],
            objectSrc: ["'none'"]
        }
    },
    // Enhanced security headers
    frameguard: { action: 'deny' }, // X-Frame-Options: DENY
    contentTypeOptions: true, // X-Content-Type-Options: nosniff
    crossOriginEmbedderPolicy: false,
    // Additional security headers
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
    },
    noSniff: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));

// Additional custom security headers
app.use((req, res, next) => {
    // X-XSS-Protection header (for older browsers)
    res.setHeader('X-XSS-Protection', '1; mode=block');
    // Additional security headers
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    res.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
    next();
});

// Static serving with aggressive caching
const staticOptions = {
    maxAge: '1y',
    immutable: true,
    etag: true,
    lastModified: true,
    setHeaders: (res, filepath) => {
        if (filepath.endsWith('.css')) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (filepath.endsWith('.js')) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        } else if (filepath.match(/\.(png|jpg|jpeg|gif|ico|svg|webp)$/)) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
        }
    }
};

app.use(express.static(__dirname, staticOptions));

// HTTP/2 Server Push headers with performance optimization
app.use((req, res, next) => {
    if (req.path === '/') {
        res.setHeader('Link', [
            '</style.css>; rel=preload; as=style',
            '</assets/img/profile.webp>; rel=preload; as=image; fetchpriority=high',
            '</main.js>; rel=preload; as=script'
        ].join(', '));
    }
    next();
});

// Routes
app.get('/', (req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Blog detail page route with clean URLs
app.get('/blogs/:slug', (req, res) => {
    res.setHeader('Cache-Control', 'public, max-age=3600');
    res.sendFile(path.join(__dirname, 'blog-detail.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));