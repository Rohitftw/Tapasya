<?php
/**
 * Language Detection
 * Defaults to English ('en') for all visitors from all countries
 * English is the primary language
 * NL pages are hidden/disabled
 */

function getVisitorCountry() {
    // Check if language preference is already set in cookie (respects user choice)
    if (isset($_COOKIE['site_language'])) {
        return $_COOKIE['site_language'];
    }
    
    // Default to English for all visitors from all countries
    // English is the primary language
    return 'en';
}

// Get and return language code
$detected_language = getVisitorCountry();

// Set cookie for 30 days to remember preference (only if not already set)
if (!isset($_COOKIE['site_language'])) {
    setcookie('site_language', $detected_language, time() + (30 * 24 * 60 * 60), '/', '', false, true);
}

return $detected_language;
?>

