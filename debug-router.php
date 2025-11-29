<?php
/**
 * Debug Language Router
 * Use this to test if the language router is working correctly
 */

echo "<h1>Language Router Debug</h1>";
echo "<hr>";

// Test 1: Check if files exist
echo "<h2>1. File Existence Check</h2>";
$files_to_check = [
    'detect-language.php',
    'language-router.php',
    'index.html',
    'nl/index.html'
];

foreach ($files_to_check as $file) {
    $exists = file_exists(__DIR__ . '/' . $file);
    $status = $exists ? '<span style="color:green;">✓ EXISTS</span>' : '<span style="color:red;">✗ NOT FOUND</span>';
    echo "<p><strong>$file:</strong> $status</p>";
}

// Test 2: Check PHP functions
echo "<h2>2. PHP Function Availability</h2>";
$functions = ['curl_init', 'file_exists', 'readfile', 'header', 'setcookie'];
foreach ($functions as $func) {
    $available = function_exists($func);
    $status = $available ? '<span style="color:green;">✓ Available</span>' : '<span style="color:red;">✗ Not Available</span>';
    echo "<p><strong>$func():</strong> $status</p>";
}

// Test 3: Check server variables
echo "<h2>3. Server Information</h2>";
echo "<p><strong>REQUEST_URI:</strong> " . ($_SERVER['REQUEST_URI'] ?? 'Not set') . "</p>";
echo "<p><strong>SCRIPT_NAME:</strong> " . ($_SERVER['SCRIPT_NAME'] ?? 'Not set') . "</p>";
echo "<p><strong>DOCUMENT_ROOT:</strong> " . ($_SERVER['DOCUMENT_ROOT'] ?? 'Not set') . "</p>";
echo "<p><strong>__DIR__:</strong> " . __DIR__ . "</p>";

// Test 4: Check if detect-language.php can be loaded
echo "<h2>4. Detect Language Test</h2>";
if (file_exists(__DIR__ . '/detect-language.php')) {
    try {
        require_once __DIR__ . '/detect-language.php';
        if (function_exists('getVisitorCountry')) {
            $lang = getVisitorCountry();
            echo "<p style='color:green;'><strong>✓ Function loaded successfully</strong></p>";
            echo "<p><strong>Detected Language:</strong> $lang</p>";
        } else {
            echo "<p style='color:red;'><strong>✗ Function getVisitorCountry() not found</strong></p>";
        }
    } catch (Exception $e) {
        echo "<p style='color:red;'><strong>✗ Error loading file:</strong> " . htmlspecialchars($e->getMessage()) . "</p>";
    }
} else {
    echo "<p style='color:red;'><strong>✗ detect-language.php not found</strong></p>";
}

// Test 5: Check cookies
echo "<h2>5. Cookie Information</h2>";
if (isset($_COOKIE['site_language'])) {
    echo "<p><strong>Cookie 'site_language':</strong> " . htmlspecialchars($_COOKIE['site_language']) . "</p>";
} else {
    echo "<p><strong>Cookie 'site_language':</strong> Not set</p>";
}

// Test 6: Check .htaccess routing
echo "<h2>6. Routing Test</h2>";
echo "<p>If you can see this page, PHP is working.</p>";
echo "<p>If language-router.php is being called for the homepage, you should see a redirect or the homepage content.</p>";

echo "<hr>";
echo "<p><a href='index.html'>Try accessing index.html</a></p>";
echo "<p><a href='nl/index.html'>Try accessing nl/index.html</a></p>";
?>

