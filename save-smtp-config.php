<?php
/**
 * Save SMTP Configuration
 * Simple script to save SMTP settings
 */

require_once __DIR__ . '/email-config.php';

// Set JSON header
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Method not allowed'
    ]);
    exit();
}

try {
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        throw new Exception('Invalid JSON data');
    }
    
    // Validate required fields
    $required = ['smtp_host', 'smtp_port', 'smtp_username', 'smtp_password'];
    foreach ($required as $field) {
        if (empty($input[$field])) {
            throw new Exception("Missing required field: $field");
        }
    }
    
    // Save configuration
    $result = saveEmailConfig($input);
    
    if ($result === false) {
        throw new Exception('Failed to save configuration');
    }
    
    echo json_encode([
        'success' => true,
        'message' => 'SMTP settings saved successfully'
    ]);
    
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => $e->getMessage()
    ]);
}
?>
