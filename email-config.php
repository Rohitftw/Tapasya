<?php
/**
 * Email Configuration
 * Centralized email settings for the website
 */

// Load SMTP configuration
function getEmailConfig() {
    // Try to load from JSON file
    $configFile = __DIR__ . '/smtp-config.json';
    
    if (file_exists($configFile)) {
        $config = json_decode(file_get_contents($configFile), true);
        if ($config) {
            return $config;
        }
    }
    
    // Default configuration (fallback)
    return [
        'smtp_host' => '',
        'smtp_port' => 587,
        'smtp_username' => '',
        'smtp_password' => '',
        'smtp_encryption' => 'tls',
        'from_email' => 'noreply@tapasyareizen.nl',
        'from_name' => 'Tapasya Reizen',
        'to_email' => 'info@tapasyareizen.nl',
        'reply_to' => 'info@tapasyareizen.nl'
    ];
}

// Save SMTP configuration
function saveEmailConfig($config) {
    $configFile = __DIR__ . '/smtp-config.json';
    return file_put_contents($configFile, json_encode($config, JSON_PRETTY_PRINT));
}

