// Tapasya Reizen Dashboard - Real Data API Integration
// This file handles integration with Google Analytics 4 and Google Search Console

// ==========================================
// CONFIGURATION - Add Your API Keys Here
// ==========================================

const API_CONFIG = {
    // Google Analytics 4
    GA4_MEASUREMENT_ID: 'G-XXXXXXXXXX', // Replace with your GA4 Measurement ID
    GA4_API_SECRET: 'YOUR_API_SECRET', // Replace with your API secret
    GA4_PROPERTY_ID: 'properties/XXXXXX', // Replace with your property ID
    
    // Google Search Console
    GSC_SITE_URL: 'https://www.tapasyareizen.nl',
    
    // OAuth 2.0 Credentials (for server-side)
    GOOGLE_CLIENT_ID: 'YOUR_CLIENT_ID.apps.googleusercontent.com',
    GOOGLE_CLIENT_SECRET: 'YOUR_CLIENT_SECRET',
    GOOGLE_REFRESH_TOKEN: 'YOUR_REFRESH_TOKEN',
    
    // Optional: Your own backend API endpoint
    BACKEND_API_URL: 'https://your-backend-api.com/api'
};

// ==========================================
// GOOGLE ANALYTICS 4 - REAL DATA FETCHER
// ==========================================

class GoogleAnalyticsAPI {
    constructor() {
        this.propertyId = API_CONFIG.GA4_PROPERTY_ID;
        this.accessToken = null;
    }
    
    // Get OAuth access token
    async getAccessToken() {
        if (this.accessToken) return this.accessToken;
        
        try {
            const response = await fetch('https://oauth2.googleapis.com/token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: new URLSearchParams({
                    client_id: API_CONFIG.GOOGLE_CLIENT_ID,
                    client_secret: API_CONFIG.GOOGLE_CLIENT_SECRET,
                    refresh_token: API_CONFIG.GOOGLE_REFRESH_TOKEN,
                    grant_type: 'refresh_token'
                })
            });
            
            const data = await response.json();
            this.accessToken = data.access_token;
            return this.accessToken;
        } catch (error) {
            console.error('Error getting access token:', error);
            return null;
        }
    }
    
    // Fetch real visitor data
    async getVisitorData(startDate = '30daysAgo', endDate = 'today') {
        const token = await this.getAccessToken();
        if (!token) return null;
        
        try {
            const response = await fetch(`https://analyticsdata.googleapis.com/v1beta/${this.propertyId}:runReport`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    dateRanges: [{ startDate, endDate }],
                    metrics: [
                        { name: 'activeUsers' },
                        { name: 'sessions' },
                        { name: 'screenPageViews' },
                        { name: 'averageSessionDuration' }
                    ],
                    dimensions: [{ name: 'date' }]
                })
            });
            
            const data = await response.json();
            return this.processVisitorData(data);
        } catch (error) {
            console.error('Error fetching GA4 data:', error);
            return null;
        }
    }
    
    // Process GA4 data
    processVisitorData(data) {
        if (!data.rows) return { totalVisitors: 0, chartData: [] };
        
        let totalVisitors = 0;
        const chartData = data.rows.map(row => {
            const visitors = parseInt(row.metricValues[0].value);
            totalVisitors += visitors;
            return {
                date: row.dimensionValues[0].value,
                visitors: visitors
            };
        });
        
        return { totalVisitors, chartData };
    }
    
    // Get top pages
    async getTopPages() {
        const token = await this.getAccessToken();
        if (!token) return null;
        
        try {
            const response = await fetch(`https://analyticsdata.googleapis.com/v1beta/${this.propertyId}:runReport`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    dateRanges: [{ startDate: '30daysAgo', endDate: 'today' }],
                    metrics: [{ name: 'screenPageViews' }],
                    dimensions: [{ name: 'pagePath' }],
                    limit: 10,
                    orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }]
                })
            });
            
            const data = await response.json();
            return this.processTopPages(data);
        } catch (error) {
            console.error('Error fetching top pages:', error);
            return null;
        }
    }
    
    processTopPages(data) {
        if (!data.rows) return [];
        
        return data.rows.map(row => ({
            page: row.dimensionValues[0].value,
            views: parseInt(row.metricValues[0].value)
        }));
    }
}

// ==========================================
// GOOGLE SEARCH CONSOLE - REAL DATA FETCHER
// ==========================================

class GoogleSearchConsoleAPI {
    constructor() {
        this.siteUrl = API_CONFIG.GSC_SITE_URL;
        this.accessToken = null;
    }
    
    async getAccessToken() {
        if (this.accessToken) return this.accessToken;
        
        try {
            const response = await fetch('https://oauth2.googleapis.com/token', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/x-www-form-urlencoded'
                },
                body: new URLSearchParams({
                    client_id: API_CONFIG.GOOGLE_CLIENT_ID,
                    client_secret: API_CONFIG.GOOGLE_CLIENT_SECRET,
                    refresh_token: API_CONFIG.GOOGLE_REFRESH_TOKEN,
                    grant_type: 'refresh_token'
                })
            });
            
            const data = await response.json();
            this.accessToken = data.access_token;
            return this.accessToken;
        } catch (error) {
            console.error('Error getting access token:', error);
            return null;
        }
    }
    
    // Get keyword rankings
    async getKeywordRankings(startDate = null, endDate = null) {
        if (!startDate) {
            const today = new Date();
            endDate = today.toISOString().split('T')[0];
            const thirtyDaysAgo = new Date(today.setDate(today.getDate() - 30));
            startDate = thirtyDaysAgo.toISOString().split('T')[0];
        }
        
        const token = await this.getAccessToken();
        if (!token) return null;
        
        try {
            const response = await fetch(`https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(this.siteUrl)}/searchAnalytics/query`, {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    startDate,
                    endDate,
                    dimensions: ['query', 'page'],
                    rowLimit: 25,
                    aggregationType: 'auto'
                })
            });
            
            const data = await response.json();
            return this.processKeywordData(data);
        } catch (error) {
            console.error('Error fetching GSC data:', error);
            return null;
        }
    }
    
    processKeywordData(data) {
        if (!data.rows) return [];
        
        return data.rows.map(row => ({
            keyword: row.keys[0],
            page: row.keys[1],
            clicks: row.clicks,
            impressions: row.impressions,
            ctr: (row.ctr * 100).toFixed(2),
            position: Math.round(row.position)
        }));
    }
    
    // Get indexed pages count
    async getIndexedPages() {
        const token = await this.getAccessToken();
        if (!token) return null;
        
        try {
            const response = await fetch(`https://searchconsole.googleapis.com/webmasters/v3/sites/${encodeURIComponent(this.siteUrl)}/sitemaps`, {
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            const data = await response.json();
            return data.sitemap ? data.sitemap[0].contents[0].indexed : 0;
        } catch (error) {
            console.error('Error fetching indexed pages:', error);
            return null;
        }
    }
}

// ==========================================
// DASHBOARD DATA MANAGER
// ==========================================

class DashboardDataManager {
    constructor() {
        this.ga4 = new GoogleAnalyticsAPI();
        this.gsc = new GoogleSearchConsoleAPI();
        this.cache = {};
        this.cacheExpiry = 5 * 60 * 1000; // 5 minutes
    }
    
    // Check if cached data is still valid
    isCacheValid(key) {
        if (!this.cache[key]) return false;
        return Date.now() - this.cache[key].timestamp < this.cacheExpiry;
    }
    
    // Fetch all dashboard data
    async fetchAllData() {
        try {
            // Check cache first
            if (this.isCacheValid('allData')) {
                return this.cache.allData.data;
            }
            
            // Fetch from APIs in parallel
            const [visitorData, topPages, keywordData, indexedPages] = await Promise.all([
                this.ga4.getVisitorData(),
                this.ga4.getTopPages(),
                this.gsc.getKeywordRankings(),
                this.gsc.getIndexedPages()
            ]);
            
            const dashboardData = {
                visitors: visitorData,
                topPages: topPages,
                keywords: keywordData,
                indexedPages: indexedPages,
                lastUpdated: new Date().toISOString()
            };
            
            // Cache the data
            this.cache.allData = {
                data: dashboardData,
                timestamp: Date.now()
            };
            
            return dashboardData;
        } catch (error) {
            console.error('Error fetching dashboard data:', error);
            return null;
        }
    }
    
    // Update dashboard UI with real data
    async updateDashboard() {
        const data = await this.fetchAllData();
        
        if (!data) {
            console.warn('Using simulated data - real API not configured');
            return;
        }
        
        // Update visitor count
        if (data.visitors) {
            this.updateVisitorCount(data.visitors.totalVisitors);
            this.updateTrafficChart(data.visitors.chartData);
        }
        
        // Update top pages
        if (data.topPages) {
            this.updateTopPages(data.topPages);
        }
        
        // Update keyword rankings
        if (data.keywords) {
            this.updateKeywordRankings(data.keywords);
        }
        
        // Update indexed pages
        if (data.indexedPages) {
            this.updateIndexedPages(data.indexedPages);
        }
    }
    
    updateVisitorCount(count) {
        const element = document.getElementById('total-visitors');
        if (element) {
            animateCounter('total-visitors', 0, count, 2000);
        }
    }
    
    updateTrafficChart(chartData) {
        // Transform data for Chart.js
        const labels = chartData.map(d => {
            const date = new Date(d.date);
            return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        });
        const values = chartData.map(d => d.visitors);
        
        // Update existing chart or create new one
        const ctx = document.getElementById('trafficChart');
        if (ctx && typeof Chart !== 'undefined') {
            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: labels,
                    datasets: [{
                        label: 'Organic Traffic',
                        data: values,
                        borderColor: '#f59e0b',
                        backgroundColor: 'rgba(245, 158, 11, 0.1)',
                        tension: 0.4,
                        fill: true,
                        borderWidth: 3
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false
                }
            });
        }
    }
    
    updateTopPages(pages) {
        // Implementation in dashboard-controller.js
        console.log('Top pages updated:', pages);
    }
    
    updateKeywordRankings(keywords) {
        // Implementation in dashboard-controller.js
        console.log('Keywords updated:', keywords);
    }
    
    updateIndexedPages(count) {
        // Update in dashboard
        console.log('Indexed pages:', count);
    }
}

// ==========================================
// SIMPLE BACKEND PROXY (Alternative Method)
// ==========================================

// If you want to use your own backend to fetch data
class BackendAPIClient {
    constructor() {
        this.apiUrl = API_CONFIG.BACKEND_API_URL;
    }
    
    async fetchDashboardData() {
        try {
            const response = await fetch(`${this.apiUrl}/dashboard`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    // Add authentication header if needed
                    'Authorization': 'Bearer YOUR_API_KEY'
                }
            });
            
            if (!response.ok) {
                throw new Error('Failed to fetch data from backend');
            }
            
            return await response.json();
        } catch (error) {
            console.error('Error fetching from backend:', error);
            return null;
        }
    }
}

// ==========================================
// EXPORT FOR USE IN DASHBOARD
// ==========================================

// Initialize data manager
const dashboardDataManager = new DashboardDataManager();

// Auto-refresh every 5 minutes
setInterval(() => {
    dashboardDataManager.updateDashboard();
}, 5 * 60 * 1000);

// Export for global use
if (typeof window !== 'undefined') {
    window.DashboardDataManager = dashboardDataManager;
}

