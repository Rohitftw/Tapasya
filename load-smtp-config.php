<?php
/**
 * Load SMTP Configuration
 * Simple script to load and display current SMTP settings
 */

require_once __DIR__ . '/email-config.php';

$config = getEmailConfig();

// Set JSON header
header('Content-Type: application/json');

echo json_encode([
    'success' => true,
    'data' => $config
]);
?>
