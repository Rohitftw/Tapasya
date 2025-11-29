// Google Analytics 4 & Performance Optimization
(function() {
    'use strict';

    // Google Analytics 4 - Replace 'G-XXXXXXXXXX' with your actual GA4 Measurement ID
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', 'G-XXXXXXXXXX', {
        'page_title': document.title,
        'page_location': window.location.href,
        'page_path': window.location.pathname
    });

    // Load GA4 script asynchronously
    const gaScript = document.createElement('script');
    gaScript.async = true;
    gaScript.src = 'https://www.googletagmanager.com/gtag/js?id=G-XXXXXXXXXX';
    document.head.appendChild(gaScript);

    // Performance Monitoring
    window.addEventListener('load', function() {
        // Log performance metrics
        if ('performance' in window && 'timing' in window.performance) {
            const timing = window.performance.timing;
            const loadTime = timing.loadEventEnd - timing.navigationStart;
            
            gtag('event', 'timing_complete', {
                'name': 'page_load',
                'value': loadTime,
                'event_category': 'Performance'
            });
        }

        // Track page engagement
        let maxScroll = 0;
        window.addEventListener('scroll', function() {
            const scrollPercent = Math.round((window.scrollY / (document.body.scrollHeight - window.innerHeight)) * 100);
            if (scrollPercent > maxScroll) {
                maxScroll = scrollPercent;
                if (scrollPercent >= 25 && scrollPercent < 50) {
                    gtag('event', 'scroll', {'percent': '25'});
                } else if (scrollPercent >= 50 && scrollPercent < 75) {
                    gtag('event', 'scroll', {'percent': '50'});
                } else if (scrollPercent >= 75 && scrollPercent < 100) {
                    gtag('event', 'scroll', {'percent': '75'});
                } else if (scrollPercent === 100) {
                    gtag('event', 'scroll', {'percent': '100'});
                }
            }
        });

        // Track external link clicks
        document.addEventListener('click', function(e) {
            const link = e.target.closest('a');
            if (link && link.hostname !== window.location.hostname) {
                gtag('event', 'click', {
                    'event_category': 'outbound',
                    'event_label': link.href
                });
            }
        });

        // Track tour detail button clicks
        const tourButtons = document.querySelectorAll('a[href*=".html"]');
        tourButtons.forEach(button => {
            button.addEventListener('click', function() {
                const tourName = this.getAttribute('href');
                gtag('event', 'tour_click', {
                    'event_category': 'engagement',
                    'event_label': tourName
                });
            });
        });

        // Track contact form submissions
        const contactForms = document.querySelectorAll('form');
        contactForms.forEach(form => {
            form.addEventListener('submit', function() {
                gtag('event', 'form_submit', {
                    'event_category': 'contact',
                    'event_label': 'contact_form'
                });
            });
        });
    });

    // Lazy Loading Images (if any are added later)
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                        observer.unobserve(img);
                    }
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }

    // Core Web Vitals Monitoring
    if ('PerformanceObserver' in window) {
        // Largest Contentful Paint (LCP)
        try {
            const lcpObserver = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                const lastEntry = entries[entries.length - 1];
                gtag('event', 'web_vitals', {
                    'metric': 'LCP',
                    'value': Math.round(lastEntry.renderTime || lastEntry.loadTime),
                    'event_category': 'Performance'
                });
            });
            lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        } catch (e) {}

        // First Input Delay (FID)
        try {
            const fidObserver = new PerformanceObserver((list) => {
                const entries = list.getEntries();
                entries.forEach(entry => {
                    gtag('event', 'web_vitals', {
                        'metric': 'FID',
                        'value': Math.round(entry.processingStart - entry.startTime),
                        'event_category': 'Performance'
                    });
                });
            });
            fidObserver.observe({ entryTypes: ['first-input'] });
        } catch (e) {}

        // Cumulative Layout Shift (CLS)
        try {
            let clsScore = 0;
            const clsObserver = new PerformanceObserver((list) => {
                for (const entry of list.getEntries()) {
                    if (!entry.hadRecentInput) {
                        clsScore += entry.value;
                    }
                }
            });
            clsObserver.observe({ entryTypes: ['layout-shift'] });

            window.addEventListener('beforeunload', () => {
                gtag('event', 'web_vitals', {
                    'metric': 'CLS',
                    'value': Math.round(clsScore * 1000),
                    'event_category': 'Performance'
                });
            });
        } catch (e) {}
    }

    // Visibility API for engagement tracking
    let visibilityStartTime = Date.now();
    document.addEventListener('visibilitychange', function() {
        if (document.hidden) {
            const timeSpent = Math.round((Date.now() - visibilityStartTime) / 1000);
            gtag('event', 'page_engagement', {
                'event_category': 'engagement',
                'time_spent': timeSpent
            });
        } else {
            visibilityStartTime = Date.now();
        }
    });

})();

// Service Worker Registration for PWA (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        // Uncomment when you create a service worker
        // navigator.serviceWorker.register('/sw.js')
        //     .then(reg => console.log('Service Worker registered'))
        //     .catch(err => console.log('Service Worker registration failed'));
    });
}

