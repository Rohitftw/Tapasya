<?php
/**
 * SMTP Test API
 * Tests SMTP connection with provided settings
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode([
        'success' => false,
        'error' => 'Method not allowed'
    ]);
    exit();
}

require_once __DIR__ . '/../email-sender.php';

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
    
    // Test email sending
    $testEmail = $input['test_email'] ?? 'test@example.com';
    $subject = 'SMTP Test from Tapasya Reizen';
    $content = '
        <h2>SMTP Test Successful!</h2>
        <p>Your SMTP configuration is working correctly.</p>
        <div class="info-row">
            <span class="info-label">Test Time:</span> ' . date('Y-m-d H:i:s') . '
        </div>
        <div class="info-row">
            <span class="info-label">SMTP Host:</span> ' . htmlspecialchars($input['smtp_host']) . '
        </div>
        <div class="info-row">
            <span class="info-label">Port:</span> ' . htmlspecialchars($input['smtp_port']) . '
        </div>
        <p style="margin-top: 20px;">If you received this email, your email system is working!</p>
    ';
    
    $body = formatEmailBody($content, 'SMTP Test');
    
    // Send test email
    $result = sendEmail($testEmail, $subject, $body);
    
    if ($result['success']) {
        echo json_encode([
            'success' => true,
            'message' => 'SMTP connection test successful! Test email sent to ' . $testEmail
        ]);
    } else {
        echo json_encode([
            'success' => false,
            'error' => $result['message']
        ]);
    }
    
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'SMTP test failed: ' . $e->getMessage()
    ]);
}
?>
