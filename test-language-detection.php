<?php
/**
 * Test Language Detection System
 * This script helps verify that language detection and routing work correctly
 */

require_once __DIR__ . '/detect-language.php';

echo "<h1>Language Detection Test</h1>";
echo "<hr>";

// Test 1: Check current IP and detected language
$ip = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? 
      $_SERVER['HTTP_X_FORWARDED_FOR'] ?? 
      $_SERVER['REMOTE_ADDR'] ?? 
      'unknown';

echo "<h2>1. Current Visitor Information</h2>";
echo "<p><strong>IP Address:</strong> " . htmlspecialchars($ip) . "</p>";

// Get detected language
$detected_lang = getVisitorCountry();
echo "<p><strong>Detected Language:</strong> " . htmlspecialchars($detected_lang) . "</p>";

// Check cookie
if (isset($_COOKIE['site_language'])) {
    echo "<p><strong>Cookie Value:</strong> " . htmlspecialchars($_COOKIE['site_language']) . " (This takes priority over IP)</p>";
} else {
    echo "<p><strong>Cookie Value:</strong> Not set (Will use IP detection)</p>";
}

// Test 2: Test IP geolocation API
echo "<h2>2. IP Geolocation Test</h2>";
if ($ip !== '127.0.0.1' && $ip !== '::1' && $ip !== 'unknown') {
    $api_url = "https://ipapi.co/{$ip}/country_code/";
    echo "<p><strong>API URL:</strong> <a href='$api_url' target='_blank'>$api_url</a></p>";
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $api_url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 2);
    curl_setopt($ch, CURLOPT_CONNECTTIMEOUT, 2);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
    $country = trim(curl_exec($ch));
    $http_code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    echo "<p><strong>Country Code:</strong> " . htmlspecialchars($country) . "</p>";
    echo "<p><strong>HTTP Status:</strong> $http_code</p>";
    
    if ($country === 'NL') {
        echo "<p style='color: green;'><strong>✓ Netherlands detected - Should show Dutch</strong></p>";
    } else {
        echo "<p style='color: blue;'><strong>→ Not Netherlands ($country) - Should show English</strong></p>";
    }
} else {
    echo "<p style='color: orange;'>Localhost detected - Defaulting to English for development</p>";
}

// Test 3: Expected behavior
echo "<h2>3. Expected Behavior</h2>";
echo "<ul>";
echo "<li><strong>If from Netherlands (NL) and no cookie:</strong> Should redirect to <code>/nl/index.html</code></li>";
echo "<li><strong>If cookie is 'nl':</strong> Should show Dutch pages</li>";
echo "<li><strong>If cookie is 'en':</strong> Should show English pages (even if from Netherlands)</li>";
echo "<li><strong>If not from Netherlands and no cookie:</strong> Should show English pages</li>";
echo "</ul>";

// Test 4: Cookie management
echo "<h2>4. Cookie Management</h2>";
if (isset($_GET['set_cookie'])) {
    $lang = $_GET['set_cookie'] === 'nl' ? 'nl' : 'en';
    setcookie('site_language', $lang, time() + (30 * 24 * 60 * 60), '/', '', false, true);
    echo "<p style='color: green;'>Cookie set to: <strong>$lang</strong></p>";
    echo "<p><a href='test-language-detection.php'>Refresh page</a></p>";
} else {
    echo "<p><a href='?set_cookie=nl'>Set Cookie to 'nl' (Dutch)</a> | <a href='?set_cookie=en'>Set Cookie to 'en' (English)</a> | <a href='?clear_cookie=1'>Clear Cookie</a></p>";
}

if (isset($_GET['clear_cookie'])) {
    setcookie('site_language', '', time() - 3600, '/');
    echo "<p style='color: orange;'>Cookie cleared. <a href='test-language-detection.php'>Refresh page</a></p>";
}

// Test 5: File existence
echo "<h2>5. File Existence Check</h2>";
$dutch_file = __DIR__ . '/nl/index.html';
if (file_exists($dutch_file)) {
    echo "<p style='color: green;'>✓ Dutch homepage exists: <code>nl/index.html</code></p>";
} else {
    echo "<p style='color: red;'>✗ Dutch homepage NOT found: <code>nl/index.html</code></p>";
}

$english_file = __DIR__ . '/index.html';
if (file_exists($english_file)) {
    echo "<p style='color: green;'>✓ English homepage exists: <code>index.html</code></p>";
} else {
    echo "<p style='color: red;'>✗ English homepage NOT found: <code>index.html</code></p>";
}

echo "<hr>";
echo "<p><a href='index.html'>Go to English Homepage</a> | <a href='nl/index.html'>Go to Dutch Homepage</a></p>";
?>

