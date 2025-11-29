<?php
/**
 * Language Router
 * Handles automatic redirection to English (primary language)
 * Defaults to English for all visitors from all countries
 * NL pages are hidden/disabled - redirects to English
 */

// Error handling - don't show errors to users, but log them
error_reporting(E_ALL);
ini_set('display_errors', 0);
ini_set('log_errors', 1);

// Check if detect-language.php exists
if (!file_exists(__DIR__ . '/detect-language.php')) {
    // If detection file doesn't exist, just serve the requested file
    $requested_path = $_SERVER['REQUEST_URI'];
    $requested_path = strtok($requested_path, '?');
    $requested_file = __DIR__ . $requested_path;
    if ($requested_path === '/' || $requested_path === '/index.html') {
        $requested_file = __DIR__ . '/index.html';
    }
    if (file_exists($requested_file)) {
        header('Content-Type: text/html; charset=utf-8');
        readfile($requested_file);
        exit;
    }
    return;
}

require_once __DIR__ . '/detect-language.php';

// Get detected language
// Note: When detect-language.php is included, it automatically calls getVisitorCountry() and sets cookie
// We call it again here to get the language value (cookie won't be in $_COOKIE until next request)
$lang = getVisitorCountry();

// Force English as default if no cookie is set (should already be 'en' from detect-language.php, but ensure it)
if (!isset($_COOKIE['site_language'])) {
    $lang = 'en';
}

// Get current request path
$requested_path = $_SERVER['REQUEST_URI'];
$requested_path = strtok($requested_path, '?'); // Remove query string

// Skip routing for assets, API endpoints, and PHP files
$skip_patterns = [
    '/\.(css|js|jpg|jpeg|png|gif|svg|ico|woff|woff2|ttf|eot|json|xml|php)$/i',
    '/^(api|images|videos|vendor|nl)\//',
    '/^\/language-router\.php/',
    '/^\/detect-language\.php/'
];

foreach ($skip_patterns as $pattern) {
    if (preg_match($pattern, $requested_path)) {
        return; // Don't redirect, let the request proceed normally
    }
}

// Check if user is already on the correct language page
$is_on_dutch_path = (strpos($requested_path, '/nl/') !== false);

// NL pages are hidden - always redirect to English
if ($is_on_dutch_path) {
    $english_path = str_replace('/nl/', '/', $requested_path);
    // Handle root case
    if ($english_path === '/nl/' || $english_path === '/nl/index.html') {
        $english_path = '/';
    }
    // Ensure we don't have double slashes
    $english_path = str_replace('//', '/', $english_path);
    // Remove .html if it's index.html to redirect to root
    if ($english_path === '/index.html') {
        $english_path = '/';
    }
    header("Location: $english_path", true, 302);
    exit;
}

// Always default to English - no redirects to Dutch
// English is the primary language for all visitors

// If already on correct language page, serve the requested file
// This prevents unnecessary redirects when user is already on the right page
$requested_file = __DIR__ . $requested_path;

// Handle root/index requests
if ($requested_path === '/' || $requested_path === '/index.html' || empty($requested_path)) {
    $requested_file = __DIR__ . '/index.html';
}

// Also try with .html extension if original doesn't exist
if (!file_exists($requested_file) && !strpos($requested_path, '.html')) {
    $requested_file = __DIR__ . $requested_path . '.html';
}

// If file exists, serve it
if (file_exists($requested_file) && is_file($requested_file)) {
    // Set proper content type
    header('Content-Type: text/html; charset=utf-8');
    // Read and output the file
    readfile($requested_file);
    exit;
}

// If file doesn't exist, let Apache handle 404 or return to allow other rules
// Don't output anything that might cause issues
return;
?>

