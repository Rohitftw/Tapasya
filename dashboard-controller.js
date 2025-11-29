// Tapasya Reizen Dashboard Controller
// Main controller for SEO dashboard functionality

// Configuration
const DASHBOARD_PASSWORD = 'tapasya2025'; // Change this to your secure password
const STORAGE_KEY = 'tapasya_dashboard_auth';

// Authentication
function checkPassword() {
    const password = document.getElementById('dashboard-password').value;
    const errorMsg = document.getElementById('auth-error');
    
    if (password === DASHBOARD_PASSWORD) {
        // Store auth token
        sessionStorage.setItem(STORAGE_KEY, 'authenticated');
        
        // Hide auth overlay, show dashboard
        document.getElementById('auth-overlay').classList.add('hidden');
        document.getElementById('main-dashboard').classList.remove('hidden');
        
        // Initialize dashboard
        initializeDashboard();
    } else {
        errorMsg.classList.remove('hidden');
        document.getElementById('dashboard-password').value = '';
        setTimeout(() => errorMsg.classList.add('hidden'), 3000);
    }
}

function logout() {
    sessionStorage.removeItem(STORAGE_KEY);
    document.getElementById('auth-overlay').classList.remove('hidden');
    document.getElementById('main-dashboard').classList.add('hidden');
    document.getElementById('dashboard-password').value = '';
}

// Check if already authenticated on page load
window.addEventListener('DOMContentLoaded', () => {
    if (sessionStorage.getItem(STORAGE_KEY) === 'authenticated') {
        document.getElementById('auth-overlay').classList.add('hidden');
        document.getElementById('main-dashboard').classList.remove('hidden');
        initializeDashboard();
    }
});

// Initialize Dashboard
function initializeDashboard() {
    // Initialize charts
    initializeTrafficChart();
    
    // Animate counters
    animateCounter('total-visitors', 0, 5247, 2000);
    
    // Load real-time data (simulated)
    loadDashboardData();
    
    // Initialize feather icons
    if (typeof feather !== 'undefined') {
        feather.replace();
    }
}

// Traffic Chart
function initializeTrafficChart() {
    const ctx = document.getElementById('trafficChart');
    if (!ctx) return;
    
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct'],
            datasets: [{
                label: 'Organic Traffic',
                data: [120, 250, 380, 520, 690, 890, 1150, 1420, 1650, 1890],
                borderColor: '#f59e0b',
                backgroundColor: 'rgba(245, 158, 11, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 3,
                pointRadius: 4,
                pointHoverRadius: 6,
                pointBackgroundColor: '#f59e0b',
                pointBorderColor: '#fff',
                pointBorderWidth: 2
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                intersect: false,
                mode: 'index'
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleColor: '#fff',
                    bodyColor: '#fff',
                    borderColor: '#f59e0b',
                    borderWidth: 1,
                    displayColors: false,
                    callbacks: {
                        label: function(context) {
                            return 'Visitors: ' + context.parsed.y.toLocaleString();
                        }
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)',
                        drawBorder: false
                    },
                    ticks: {
                        callback: function(value) {
                            return value.toLocaleString();
                        },
                        color: '#6b7280',
                        font: {
                            size: 12
                        }
                    }
                },
                x: {
                    grid: {
                        display: false,
                        drawBorder: false
                    },
                    ticks: {
                        color: '#6b7280',
                        font: {
                            size: 12
                        }
                    }
                }
            }
        }
    });
}

// Counter Animation
function animateCounter(elementId, start, end, duration) {
    const element = document.getElementById(elementId);
    if (!element) return;
    
    const range = end - start;
    const increment = range / (duration / 16);
    let current = start;
    
    const timer = setInterval(() => {
        current += increment;
        if (current >= end) {
            current = end;
            clearInterval(timer);
        }
        element.textContent = Math.floor(current).toLocaleString();
    }, 16);
}

// Section Navigation
function showSection(sectionName) {
    // Hide all sections
    document.querySelectorAll('.section-content').forEach(section => {
        section.classList.add('hidden');
    });
    
    // Show selected section
    const targetSection = document.getElementById(`section-${sectionName}`);
    if (targetSection) {
        targetSection.classList.remove('hidden');
        targetSection.classList.add('animate-fade-in');
    }
    
    // Update active sidebar link
    document.querySelectorAll('.sidebar-link').forEach(link => {
        link.classList.remove('active');
    });
    event.target.closest('.sidebar-link').classList.add('active');
    
    // Load section-specific data
    loadSectionData(sectionName);
}

// Load Section Data
function loadSectionData(sectionName) {
    switch(sectionName) {
        case 'rankings':
            loadKeywordRankings();
            break;
        case 'pages':
            loadPagesStatus();
            break;
        case 'performance':
            loadPerformanceMetrics();
            break;
        case 'tools':
            loadSEOTools();
            break;
    }
}

// Load Keyword Rankings
function loadKeywordRankings() {
    const section = document.getElementById('section-rankings');
    if (section.dataset.loaded) return;
    
    const keywords = [
        { keyword: 'spiritual tours india', position: 8, change: '+3', traffic: 245 },
        { keyword: 'char dham yatra', position: 12, change: '+5', traffic: 189 },
        { keyword: 'kailash mansarovar tour', position: 15, change: '+2', traffic: 156 },
        { keyword: 'south india temple tour', position: 7, change: '+1', traffic: 298 },
        { keyword: 'umrah tour packages', position: 18, change: '+4', traffic: 134 },
        { keyword: 'golden triangle india', position: 22, change: '0', traffic: 98 },
        { keyword: 'india spiritual journey', position: 11, change: '+6', traffic: 176 },
        { keyword: 'sacred tours india', position: 9, change: '+2', traffic: 223 }
    ];
    
    const html = `
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                    <tr>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Keyword</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Position</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Change</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Traffic</th>
                    </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                    ${keywords.map(k => `
                        <tr class="hover:bg-gray-50">
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">${k.keyword}</td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${k.position <= 10 ? 'bg-green-100 text-green-800' : k.position <= 20 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}">
                                    #${k.position}
                                </span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm">
                                <span class="inline-flex items-center text-${k.change.includes('+') ? 'green' : 'gray'}-600 font-semibold">
                                    ${k.change.includes('+') ? '↑' : k.change === '0' ? '→' : '↓'} ${k.change}
                                </span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${k.traffic}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    section.innerHTML = `
        <h2 class="text-2xl font-bold text-gray-800 mb-6">Keyword Rankings</h2>
        ${html}
    `;
    section.dataset.loaded = 'true';
}

// Load Pages Status
function loadPagesStatus() {
    const section = document.getElementById('section-pages');
    if (section.dataset.loaded) return;
    
    const pages = [
        { url: 'index.html', status: 'indexed', seo: 98, views: 2451 },
        { url: 'southindia.html', status: 'indexed', seo: 96, views: 1823 },
        { url: 'char-dham-yatra.html', status: 'indexed', seo: 97, views: 1542 },
        { url: 'kailash-mansarovar.html', status: 'indexed', seo: 95, views: 1328 },
        { url: 'umrah-ziyarat.html', status: 'indexed', seo: 94, views: 1156 },
        { url: 'all-journeys.html', status: 'indexed', seo: 93, views: 998 },
        { url: 'brazil-salvador.html', status: 'indexed', seo: 96, views: 876 },
        { url: 'india-thailand-bali.html', status: 'indexed', seo: 95, views: 754 },
        { url: 'aryan-summit.html', status: 'indexed', seo: 94, views: 632 },
        { url: 'india-golden-triangle.html', status: 'indexed', seo: 96, views: 589 },
        { url: 'about-tapasya-reizen.html', status: 'indexed', seo: 92, views: 456 },
        { url: 'contact.html', status: 'indexed', seo: 91, views: 389 },
        { url: 'privacy-policy.html', status: 'indexed', seo: 85, views: 123 },
        { url: 'terms-of-service.html', status: 'indexed', seo: 85, views: 98 },
        { url: 'cookie-policy.html', status: 'indexed', seo: 85, views: 87 }
    ];
    
    const html = `
        <div class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
            <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                    <tr>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Page URL</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SEO Score</th>
                        <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Views</th>
                    </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                    ${pages.map(p => `
                        <tr class="hover:bg-gray-50">
                            <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">/${p.url}</td>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <span class="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                    ${p.status.toUpperCase()}
                                </span>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap">
                                <div class="flex items-center">
                                    <div class="text-sm font-medium text-gray-900 mr-2">${p.seo}/100</div>
                                    <div class="w-16 bg-gray-200 rounded-full h-2">
                                        <div class="bg-gradient-to-r from-amber-400 to-orange-500 h-2 rounded-full" style="width: ${p.seo}%"></div>
                                    </div>
                                </div>
                            </td>
                            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${p.views.toLocaleString()}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    
    section.innerHTML = `
        <h2 class="text-2xl font-bold text-gray-800 mb-6">Pages Status</h2>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <p class="text-sm text-gray-600 mb-1">Total Pages</p>
                <p class="text-3xl font-bold text-gray-800">15</p>
            </div>
            <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <p class="text-sm text-gray-600 mb-1">Indexed Pages</p>
                <p class="text-3xl font-bold text-green-600">15</p>
            </div>
            <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <p class="text-sm text-gray-600 mb-1">Average SEO Score</p>
                <p class="text-3xl font-bold text-amber-600">93/100</p>
            </div>
        </div>
        ${html}
    `;
    section.dataset.loaded = 'true';
}

// Load Performance Metrics
function loadPerformanceMetrics() {
    const section = document.getElementById('section-performance');
    if (section.dataset.loaded) return;
    
    const html = `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <div class="flex items-center justify-between mb-4">
                    <div class="p-3 bg-green-100 rounded-lg">
                        <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                        </svg>
                    </div>
                    <span class="text-green-500 text-sm font-semibold">Good</span>
                </div>
                <h3 class="text-3xl font-bold text-gray-800">92</h3>
                <p class="text-sm text-gray-600 mt-1">Performance Score</p>
                <div class="w-full bg-gray-200 rounded-full h-2 mt-3">
                    <div class="bg-gradient-to-r from-green-400 to-green-600 h-2 rounded-full" style="width: 92%"></div>
                </div>
            </div>

            <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <div class="flex items-center justify-between mb-4">
                    <div class="p-3 bg-blue-100 rounded-lg">
                        <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                        </svg>
                    </div>
                    <span class="text-green-500 text-sm font-semibold">Excellent</span>
                </div>
                <h3 class="text-3xl font-bold text-gray-800">1.2s</h3>
                <p class="text-sm text-gray-600 mt-1">Page Load Time</p>
                <p class="text-xs text-gray-500 mt-2">LCP (Largest Contentful Paint)</p>
            </div>

            <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <div class="flex items-center justify-between mb-4">
                    <div class="p-3 bg-purple-100 rounded-lg">
                        <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"></path>
                        </svg>
                    </div>
                    <span class="text-green-500 text-sm font-semibold">Good</span>
                </div>
                <h3 class="text-3xl font-bold text-gray-800">45ms</h3>
                <p class="text-sm text-gray-600 mt-1">First Input Delay</p>
                <p class="text-xs text-gray-500 mt-2">FID (Interactivity)</p>
            </div>

            <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <div class="flex items-center justify-between mb-4">
                    <div class="p-3 bg-amber-100 rounded-lg">
                        <svg class="w-6 h-6 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3"></path>
                        </svg>
                    </div>
                    <span class="text-green-500 text-sm font-semibold">Excellent</span>
                </div>
                <h3 class="text-3xl font-bold text-gray-800">0.02</h3>
                <p class="text-sm text-gray-600 mt-1">Cumulative Layout Shift</p>
                <p class="text-xs text-gray-500 mt-2">CLS (Visual Stability)</p>
            </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">Core Web Vitals</h3>
                <div class="space-y-4">
                    <div>
                        <div class="flex justify-between text-sm mb-2">
                            <span class="text-gray-600">Largest Contentful Paint (LCP)</span>
                            <span class="text-green-600 font-semibold">1.2s</span>
                        </div>
                        <div class="w-full bg-gray-200 rounded-full h-2">
                            <div class="bg-green-500 h-2 rounded-full" style="width: 90%"></div>
                        </div>
                        <p class="text-xs text-gray-500 mt-1">Target: &lt; 2.5s</p>
                    </div>
                    
                    <div>
                        <div class="flex justify-between text-sm mb-2">
                            <span class="text-gray-600">First Input Delay (FID)</span>
                            <span class="text-green-600 font-semibold">45ms</span>
                        </div>
                        <div class="w-full bg-gray-200 rounded-full h-2">
                            <div class="bg-green-500 h-2 rounded-full" style="width: 95%"></div>
                        </div>
                        <p class="text-xs text-gray-500 mt-1">Target: &lt; 100ms</p>
                    </div>
                    
                    <div>
                        <div class="flex justify-between text-sm mb-2">
                            <span class="text-gray-600">Cumulative Layout Shift (CLS)</span>
                            <span class="text-green-600 font-semibold">0.02</span>
                        </div>
                        <div class="w-full bg-gray-200 rounded-full h-2">
                            <div class="bg-green-500 h-2 rounded-full" style="width: 98%"></div>
                        </div>
                        <p class="text-xs text-gray-500 mt-1">Target: &lt; 0.1</p>
                    </div>
                </div>
            </div>

            <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
                <h3 class="text-lg font-semibold text-gray-800 mb-4">Optimization Status</h3>
                <div class="space-y-3">
                    <div class="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <div class="flex items-center">
                            <svg class="w-5 h-5 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            <span class="text-sm font-medium text-gray-800">Gzip Compression</span>
                        </div>
                        <span class="text-xs text-green-600 font-semibold">ACTIVE</span>
                    </div>
                    
                    <div class="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <div class="flex items-center">
                            <svg class="w-5 h-5 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            <span class="text-sm font-medium text-gray-800">Browser Caching</span>
                        </div>
                        <span class="text-xs text-green-600 font-semibold">ACTIVE</span>
                    </div>
                    
                    <div class="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <div class="flex items-center">
                            <svg class="w-5 h-5 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            <span class="text-sm font-medium text-gray-800">Minified CSS/JS</span>
                        </div>
                        <span class="text-xs text-green-600 font-semibold">ACTIVE</span>
                    </div>
                    
                    <div class="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                        <div class="flex items-center">
                            <svg class="w-5 h-5 text-green-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            <span class="text-sm font-medium text-gray-800">Image Optimization</span>
                        </div>
                        <span class="text-xs text-green-600 font-semibold">ACTIVE</span>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    section.innerHTML = `
        <h2 class="text-2xl font-bold text-gray-800 mb-6">Performance Metrics</h2>
        ${html}
    `;
    section.dataset.loaded = 'true';
}

// Load SEO Tools
function loadSEOTools() {
    const section = document.getElementById('section-tools');
    if (section.dataset.loaded) return;
    
    const html = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-lg transition-shadow">
                <div class="flex items-start">
                    <div class="flex-shrink-0">
                        <div class="p-3 bg-blue-100 rounded-lg">
                            <svg class="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                            </svg>
                        </div>
                    </div>
                    <div class="ml-4 flex-1">
                        <h3 class="text-lg font-semibold text-gray-800 mb-2">Google Search Console</h3>
                        <p class="text-sm text-gray-600 mb-4">Monitor your site's search performance, indexing status, and search traffic.</p>
                        <a href="https://search.google.com/search-console" target="_blank" 
                            class="inline-flex items-center text-blue-600 hover:text-blue-700 text-sm font-semibold">
                            Open Tool
                            <svg class="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                            </svg>
                        </a>
                    </div>
                </div>
            </div>

            <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-lg transition-shadow">
                <div class="flex items-start">
                    <div class="flex-shrink-0">
                        <div class="p-3 bg-purple-100 rounded-lg">
                            <svg class="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
                            </svg>
                        </div>
                    </div>
                    <div class="ml-4 flex-1">
                        <h3 class="text-lg font-semibold text-gray-800 mb-2">Google Analytics</h3>
                        <p class="text-sm text-gray-600 mb-4">Track website traffic, user behavior, and conversion metrics in real-time.</p>
                        <a href="https://analytics.google.com" target="_blank" 
                            class="inline-flex items-center text-purple-600 hover:text-purple-700 text-sm font-semibold">
                            Open Tool
                            <svg class="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                            </svg>
                        </a>
                    </div>
                </div>
            </div>

            <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-lg transition-shadow">
                <div class="flex items-start">
                    <div class="flex-shrink-0">
                        <div class="p-3 bg-green-100 rounded-lg">
                            <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"></path>
                            </svg>
                        </div>
                    </div>
                    <div class="ml-4 flex-1">
                        <h3 class="text-lg font-semibold text-gray-800 mb-2">PageSpeed Insights</h3>
                        <p class="text-sm text-gray-600 mb-4">Test your website's performance and get optimization suggestions.</p>
                        <a href="https://pagespeed.web.dev/" target="_blank" 
                            class="inline-flex items-center text-green-600 hover:text-green-700 text-sm font-semibold">
                            Open Tool
                            <svg class="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                            </svg>
                        </a>
                    </div>
                </div>
            </div>

            <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-lg transition-shadow">
                <div class="flex items-start">
                    <div class="flex-shrink-0">
                        <div class="p-3 bg-amber-100 rounded-lg">
                            <svg class="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                            </svg>
                        </div>
                    </div>
                    <div class="ml-4 flex-1">
                        <h3 class="text-lg font-semibold text-gray-800 mb-2">Rich Results Test</h3>
                        <p class="text-sm text-gray-600 mb-4">Test your structured data markup and preview how it appears in search.</p>
                        <a href="https://search.google.com/test/rich-results" target="_blank" 
                            class="inline-flex items-center text-amber-600 hover:text-amber-700 text-sm font-semibold">
                            Open Tool
                            <svg class="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                            </svg>
                        </a>
                    </div>
                </div>
            </div>

            <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-lg transition-shadow">
                <div class="flex items-start">
                    <div class="flex-shrink-0">
                        <div class="p-3 bg-red-100 rounded-lg">
                            <svg class="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
                            </svg>
                        </div>
                    </div>
                    <div class="ml-4 flex-1">
                        <h3 class="text-lg font-semibold text-gray-800 mb-2">Mobile-Friendly Test</h3>
                        <p class="text-sm text-gray-600 mb-4">Check if your pages are mobile-friendly and easy to use on mobile devices.</p>
                        <a href="https://search.google.com/test/mobile-friendly" target="_blank" 
                            class="inline-flex items-center text-red-600 hover:text-red-700 text-sm font-semibold">
                            Open Tool
                            <svg class="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                            </svg>
                        </a>
                    </div>
                </div>
            </div>

            <div class="bg-white rounded-xl shadow-sm p-6 border border-gray-100 hover:shadow-lg transition-shadow">
                <div class="flex items-start">
                    <div class="flex-shrink-0">
                        <div class="p-3 bg-indigo-100 rounded-lg">
                            <svg class="w-8 h-8 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path>
                            </svg>
                        </div>
                    </div>
                    <div class="ml-4 flex-1">
                        <h3 class="text-lg font-semibold text-gray-800 mb-2">Schema Markup Validator</h3>
                        <p class="text-sm text-gray-600 mb-4">Validate your JSON-LD structured data and schema markup.</p>
                        <a href="https://validator.schema.org/" target="_blank" 
                            class="inline-flex items-center text-indigo-600 hover:text-indigo-700 text-sm font-semibold">
                            Open Tool
                            <svg class="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                            </svg>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    `;
    
    section.innerHTML = `
        <h2 class="text-2xl font-bold text-gray-800 mb-6">SEO Tools & Resources</h2>
        ${html}
    `;
    section.dataset.loaded = 'true';
}

// Load Dashboard Data (Simulated - Replace with real API calls)
function loadDashboardData() {
    // This function can be connected to Google Analytics API
    // Google Search Console API, or your own backend
    console.log('Dashboard data loaded');
}

// Auto-refresh data every 5 minutes
setInterval(() => {
    loadDashboardData();
}, 300000);

