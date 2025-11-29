<?php
/**
 * SMTP Settings API
 * Handles SMTP configuration loading and saving
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/../email-config.php';

// GET: Load SMTP settings
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        $config = getEmailConfig();
        echo json_encode([
            'success' => true,
            'data' => $config
        ]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'error' => 'Failed to load SMTP settings: ' . $e->getMessage()
        ]);
    }
}

// POST: Save SMTP settings
elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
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
}

else {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Method not allowed'
    ]);
}
?>
