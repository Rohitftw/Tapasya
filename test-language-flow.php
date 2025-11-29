<?php
/**
 * Test Language Detection Flow
 * This script helps verify that language detection works correctly
 */

// Include the detection function
require_once __DIR__ . '/detect-language.php';

echo "<h2>Language Detection Test</h2>";
echo "<pre>";

// Test 1: Check if cookie exists
echo "=== Test 1: Cookie Check ===\n";
if (isset($_COOKIE['site_language'])) {
    echo "Cookie exists: " . $_COOKIE['site_language'] . "\n";
} else {
    echo "No cookie set (first visit)\n";
}

// Test 2: Get visitor IP
echo "\n=== Test 2: IP Detection ===\n";
$ip = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? 
      $_SERVER['HTTP_X_FORWARDED_FOR'] ?? 
      $_SERVER['REMOTE_ADDR'] ?? 
      'unknown';

if (strpos($ip, ',') !== false) {
    $ip = trim(explode(',', $ip)[0]);
}

echo "Detected IP: " . $ip . "\n";

// Test 3: Call the function
echo "\n=== Test 3: Language Detection ===\n";
$detected_language = getVisitorCountry();
echo "Detected Language: " . $detected_language . "\n";

// Test 4: Check what would happen
echo "\n=== Test 4: Expected Behavior ===\n";
if ($detected_language === 'nl') {
    echo "✓ User from Netherlands - Should see DUTCH version\n";
    echo "  Expected redirect: / -> /nl/\n";
} else {
    echo "✓ User from other country - Should see ENGLISH version\n";
    echo "  Expected: No redirect, serve English page\n";
}

// Test 5: Check cookie after detection
echo "\n=== Test 5: Cookie Status ===\n";
if (isset($_COOKIE['site_language'])) {
    echo "Cookie after detection: " . $_COOKIE['site_language'] . "\n";
} else {
    echo "Cookie not set yet (will be set on next request)\n";
}

echo "</pre>";

// Instructions
echo "<h3>Instructions:</h3>";
echo "<ul>";
echo "<li>If you're in Netherlands: Language should be 'nl'</li>";
echo "<li>If you're in other country: Language should be 'en'</li>";
echo "<li>Clear your cookies and refresh to test first-visit behavior</li>";
echo "</ul>";

// Add button to clear cookie for testing
echo "<form method='post'>";
echo "<button type='submit' name='clear_cookie' style='padding: 10px 20px; background: #f59e0b; color: white; border: none; border-radius: 5px; cursor: pointer;'>Clear Language Cookie (for testing)</button>";
echo "</form>";

if (isset($_POST['clear_cookie'])) {
    setcookie('site_language', '', time() - 3600, '/');
    echo "<p style='color: green;'>Cookie cleared! Refresh the page to test first-visit detection.</p>";
}
?>

