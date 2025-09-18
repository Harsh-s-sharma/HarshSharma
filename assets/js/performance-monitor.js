// Performance Monitoring Script
// Tracks Core Web Vitals and other performance metrics

class PerformanceMonitor {
    constructor() {
        this.metrics = {};
        this.observers = [];
        this.initializeMonitoring();
    }

    initializeMonitoring() {
        // Wait for page to be fully loaded
        if (document.readyState === 'complete') {
            this.startMonitoring();
        } else {
            window.addEventListener('load', () => this.startMonitoring());
        }
    }

    startMonitoring() {
        this.measureCLS();
        this.measureFID();
        this.measureLCP();
        this.measureTTFB();
        this.measureCustomMetrics();
        
        // Report metrics after 5 seconds
        setTimeout(() => this.reportMetrics(), 5000);
    }

    measureCLS() {
        let clsValue = 0;
        let clsEntries = [];

        const observer = new PerformanceObserver((entryList) => {
            for (const entry of entryList.getEntries()) {
                if (!entry.hadRecentInput) {
                    clsValue += entry.value;
                    clsEntries.push(entry);
                }
            }
            this.metrics.cls = clsValue;
        });

        observer.observe({ type: 'layout-shift', buffered: true });
        this.observers.push(observer);
    }

    measureFID() {
        const observer = new PerformanceObserver((entryList) => {
            for (const entry of entryList.getEntries()) {
                if (entry.name === 'first-input') {
                    this.metrics.fid = entry.processingStart - entry.startTime;
                }
            }
        });

        observer.observe({ type: 'first-input', buffered: true });
        this.observers.push(observer);
    }

    measureLCP() {
        const observer = new PerformanceObserver((entryList) => {
            const entries = entryList.getEntries();
            const lastEntry = entries[entries.length - 1];
            this.metrics.lcp = lastEntry.startTime;
        });

        observer.observe({ type: 'largest-contentful-paint', buffered: true });
        this.observers.push(observer);
    }

    measureTTFB() {
        const navigation = performance.getEntriesByType('navigation')[0];
        if (navigation) {
            this.metrics.ttfb = navigation.responseStart - navigation.requestStart;
        }
    }

    measureCustomMetrics() {
        // Time to Interactive (approximate)
        this.metrics.tti = this.approximateTTI();
        
        // Resource loading times
        this.metrics.resources = this.getResourceTimings();
        
        // Font loading time
        this.metrics.fontLoadTime = this.getFontLoadTime();
    }

    approximateTTI() {
        const navigation = performance.getEntriesByType('navigation')[0];
        return navigation ? navigation.loadEventEnd - navigation.fetchStart : null;
    }

    getResourceTimings() {
        const resources = performance.getEntriesByType('resource');
        const criticalResources = resources.filter(resource => 
            resource.name.includes('style.css') ||
            resource.name.includes('main.js') ||
            resource.name.includes('profile.webp')
        );

        return criticalResources.map(resource => ({
            name: resource.name.split('/').pop(),
            duration: resource.duration,
            size: resource.transferSize
        }));
    }

    getFontLoadTime() {
        if ('fonts' in document) {
            const startTime = performance.now();
            return document.fonts.ready.then(() => {
                return performance.now() - startTime;
            });
        }
        return Promise.resolve(null);
    }

    reportMetrics() {
        const report = {
            timestamp: new Date().toISOString(),
            url: window.location.href,
            userAgent: navigator.userAgent,
            connectionType: this.getConnectionType(),
            metrics: this.metrics,
            recommendations: this.generateRecommendations()
        };

        // Log to console for development
        console.group('📊 Performance Report');
        console.log('Core Web Vitals:');
        console.log(`  CLS: ${this.metrics.cls?.toFixed(3) || 'N/A'} (Target: <0.1)`);
        console.log(`  FID: ${this.metrics.fid?.toFixed(0) || 'N/A'}ms (Target: <100ms)`);
        console.log(`  LCP: ${this.metrics.lcp?.toFixed(0) || 'N/A'}ms (Target: <2500ms)`);
        console.log(`  TTFB: ${this.metrics.ttfb?.toFixed(0) || 'N/A'}ms (Target: <600ms)`);
        console.log('Additional Metrics:', this.metrics);
        console.groupEnd();

        // Send to analytics (implement your preferred analytics solution)
        this.sendToAnalytics(report);
    }

    getConnectionType() {
        if ('connection' in navigator) {
            return navigator.connection.effectiveType;
        }
        return 'unknown';
    }

    generateRecommendations() {
        const recommendations = [];
        
        if (this.metrics.cls > 0.1) {
            recommendations.push('Consider adding explicit dimensions to images and elements');
        }
        
        if (this.metrics.fid > 100) {
            recommendations.push('Optimize JavaScript execution and reduce main thread blocking');
        }
        
        if (this.metrics.lcp > 2500) {
            recommendations.push('Optimize largest contentful paint element loading');
        }
        
        if (this.metrics.ttfb > 600) {
            recommendations.push('Improve server response time or implement CDN');
        }

        return recommendations;
    }

    sendToAnalytics(report) {
        // Send to Google Analytics (if available)
        if (typeof gtag === 'function') {
            gtag('event', 'core_web_vitals', {
                custom_parameter_cls: this.metrics.cls,
                custom_parameter_fid: this.metrics.fid,
                custom_parameter_lcp: this.metrics.lcp,
                custom_parameter_ttfb: this.metrics.ttfb
            });
        }

        // You can also send to other analytics platforms
        // Example: Custom endpoint
        try {
            fetch('/api/performance', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(report)
            }).catch(err => console.log('Performance data not sent:', err.message));
        } catch (error) {
            // Silently fail if endpoint is not available
        }
    }

    cleanup() {
        this.observers.forEach(observer => observer.disconnect());
    }
}

// Auto-initialize performance monitoring
if (typeof window !== 'undefined') {
    window.performanceMonitor = new PerformanceMonitor();
    
    // Cleanup on page unload
    window.addEventListener('beforeunload', () => {
        if (window.performanceMonitor) {
            window.performanceMonitor.cleanup();
        }
    });
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = PerformanceMonitor;
}