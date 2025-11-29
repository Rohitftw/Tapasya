<?php
/**
 * Simple SMTP Test
 * Test the connection with your saved settings
 */

require_once __DIR__ . '/email-sender.php';

// Set JSON header
header('Content-Type: application/json');

try {
    // Load current config
    $config = getEmailConfig();
    
    // Test email sending
    $testEmail = 'info@tapasyareizen.nl';
    $subject = 'SMTP Connection Test - Tapasya Reizen';
    $content = '
        <h2>✅ SMTP Connection Test Successful!</h2>
        <p>Your SMTP configuration is working correctly.</p>
        <div class="info-row">
            <span class="info-label">Test Time:</span> ' . date('Y-m-d H:i:s') . '
        </div>
        <div class="info-row">
            <span class="info-label">SMTP Host:</span> ' . htmlspecialchars($config['smtp_host']) . '
        </div>
        <div class="info-row">
            <span class="info-label">Port:</span> ' . htmlspecialchars($config['smtp_port']) . '
        </div>
        <div class="info-row">
            <span class="info-label">Encryption:</span> ' . htmlspecialchars($config['smtp_encryption']) . '
        </div>
        <p style="margin-top: 20px;">If you received this email, your email system is working perfectly!</p>
    ';
    
    $body = formatEmailBody($content, 'SMTP Connection Test');
    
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
    echo json_encode([
        'success' => false,
        'error' => 'SMTP test failed: ' . $e->getMessage()
    ]);
}
?>
