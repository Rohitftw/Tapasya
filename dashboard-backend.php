<?php
/**
 * Tapasya Reizen Dashboard - Backend API
 * Simple PHP backend to fetch real data from Google APIs
 * 
 * Usage: Place this file on your server and update dashboard.html to fetch from it
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *'); // Allow CORS
header('Access-Control-Allow-Methods: GET, POST');

// ==========================================
// CONFIGURATION - UPDATE THESE VALUES
// ==========================================

$config = [
    // Google Analytics 4
    'ga4_property_id' => 'properties/YOUR_PROPERTY_ID',
    'ga4_measurement_id' => 'G-XXXXXXXXXX',
    
    // Google Search Console
    'gsc_site_url' => 'https://www.tapasyareizen.nl',
    
    // OAuth 2.0 Credentials
    'client_id' => 'YOUR_CLIENT_ID.apps.googleusercontent.com',
    'client_secret' => 'YOUR_CLIENT_SECRET',
    'refresh_token' => 'YOUR_REFRESH_TOKEN',
    
    // Cache settings
    'cache_duration' => 300 // 5 minutes in seconds
];

// ==========================================
// OAUTH 2.0 - GET ACCESS TOKEN
// ==========================================

function getAccessToken($config) {
    $curl = curl_init();
    
    curl_setopt_array($curl, [
        CURLOPT_URL => 'https://oauth2.googleapis.com/token',
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => http_build_query([
            'client_id' => $config['client_id'],
            'client_secret' => $config['client_secret'],
            'refresh_token' => $config['refresh_token'],
            'grant_type' => 'refresh_token'
        ])
    ]);
    
    $response = curl_exec($curl);
    curl_close($curl);
    
    $data = json_decode($response, true);
    return $data['access_token'] ?? null;
}

// ==========================================
// GOOGLE ANALYTICS 4 - FETCH DATA
// ==========================================

function getGA4Data($config, $accessToken) {
    $curl = curl_init();
    
    $requestBody = json_encode([
        'dateRanges' => [
            ['startDate' => '30daysAgo', 'endDate' => 'today']
        ],
        'metrics' => [
            ['name' => 'activeUsers'],
            ['name' => 'sessions'],
            ['name' => 'screenPageViews']
        ],
        'dimensions' => [
            ['name' => 'date']
        ]
    ]);
    
    curl_setopt_array($curl, [
        CURLOPT_URL => 'https://analyticsdata.googleapis.com/v1beta/' . $config['ga4_property_id'] . ':runReport',
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $requestBody,
        CURLOPT_HTTPHEADER => [
            'Authorization: Bearer ' . $accessToken,
            'Content-Type: application/json'
        ]
    ]);
    
    $response = curl_exec($curl);
    $httpCode = curl_getinfo($curl, CURLINFO_HTTP_CODE);
    curl_close($curl);
    
    if ($httpCode === 200) {
        return json_decode($response, true);
    }
    
    return null;
}

// ==========================================
// GOOGLE SEARCH CONSOLE - FETCH DATA
// ==========================================

function getGSCData($config, $accessToken) {
    $curl = curl_init();
    
    $endDate = date('Y-m-d');
    $startDate = date('Y-m-d', strtotime('-30 days'));
    
    $requestBody = json_encode([
        'startDate' => $startDate,
        'endDate' => $endDate,
        'dimensions' => ['query', 'page'],
        'rowLimit' => 25
    ]);
    
    $siteUrl = urlencode($config['gsc_site_url']);
    
    curl_setopt_array($curl, [
        CURLOPT_URL => "https://searchconsole.googleapis.com/webmasters/v3/sites/{$siteUrl}/searchAnalytics/query",
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST => true,
        CURLOPT_POSTFIELDS => $requestBody,
        CURLOPT_HTTPHEADER => [
            'Authorization: Bearer ' . $accessToken,
            'Content-Type: application/json'
        ]
    ]);
    
    $response = curl_exec($curl);
    $httpCode = curl_getinfo($curl, CURLINFO_HTTP_CODE);
    curl_close($curl);
    
    if ($httpCode === 200) {
        return json_decode($response, true);
    }
    
    return null;
}

// ==========================================
// CACHE MANAGEMENT
// ==========================================

function getCachedData($cacheFile) {
    if (file_exists($cacheFile)) {
        $cacheData = json_decode(file_get_contents($cacheFile), true);
        $cacheAge = time() - $cacheData['timestamp'];
        
        if ($cacheAge < $GLOBALS['config']['cache_duration']) {
            return $cacheData['data'];
        }
    }
    
    return null;
}

function setCachedData($cacheFile, $data) {
    $cacheData = [
        'timestamp' => time(),
        'data' => $data
    ];
    
    file_put_contents($cacheFile, json_encode($cacheData));
}

// ==========================================
// PROCESS AND FORMAT DATA
// ==========================================

function processGA4Data($ga4Data) {
    if (!isset($ga4Data['rows'])) {
        return [
            'totalVisitors' => 0,
            'chartData' => []
        ];
    }
    
    $totalVisitors = 0;
    $chartData = [];
    
    foreach ($ga4Data['rows'] as $row) {
        $visitors = (int) $row['metricValues'][0]['value'];
        $totalVisitors += $visitors;
        
        $date = $row['dimensionValues'][0]['value'];
        $formattedDate = date('M d', strtotime($date));
        
        $chartData[] = [
            'date' => $formattedDate,
            'visitors' => $visitors
        ];
    }
    
    return [
        'totalVisitors' => $totalVisitors,
        'chartData' => $chartData
    ];
}

function processGSCData($gscData) {
    if (!isset($gscData['rows'])) {
        return [];
    }
    
    $keywords = [];
    
    foreach ($gscData['rows'] as $row) {
        $keywords[] = [
            'keyword' => $row['keys'][0],
            'page' => $row['keys'][1] ?? '',
            'clicks' => $row['clicks'],
            'impressions' => $row['impressions'],
            'ctr' => round($row['ctr'] * 100, 2),
            'position' => round($row['position'])
        ];
    }
    
    return $keywords;
}

// ==========================================
// MAIN EXECUTION
// ==========================================

try {
    $cacheFile = __DIR__ . '/dashboard-cache.json';
    
    // Check cache first
    $cachedData = getCachedData($cacheFile);
    
    if ($cachedData !== null) {
        echo json_encode([
            'success' => true,
            'cached' => true,
            'data' => $cachedData
        ]);
        exit;
    }
    
    // Get fresh data
    $accessToken = getAccessToken($config);
    
    if (!$accessToken) {
        throw new Exception('Failed to get access token');
    }
    
    // Fetch data from APIs
    $ga4Data = getGA4Data($config, $accessToken);
    $gscData = getGSCData($config, $accessToken);
    
    // Process data
    $processedGA = processGA4Data($ga4Data);
    $processedGSC = processGSCData($gscData);
    
    // Prepare response
    $responseData = [
        'visitors' => $processedGA,
        'keywords' => $processedGSC,
        'lastUpdated' => date('Y-m-d H:i:s')
    ];
    
    // Cache the data
    setCachedData($cacheFile, $responseData);
    
    // Return response
    echo json_encode([
        'success' => true,
        'cached' => false,
        'data' => $responseData
    ]);
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>

