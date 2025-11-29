<?php
// SMTP Handler - Working email functionality
// Handles SMTP configuration, testing, and email sending

require_once __DIR__ . '/email-config.php';
require_once __DIR__ . '/email-sender.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Include PHPMailer if available
if (file_exists(__DIR__ . '/vendor/autoload.php')) {
    require_once __DIR__ . '/vendor/autoload.php';
}

// Load SMTP configuration - uses centralized email-config.php
function loadSMTPConfig() {
    return getEmailConfig();
}

// Save SMTP configuration - uses centralized email-config.php
function saveSMTPConfig($config) {
    return saveEmailConfig($config);
}

// Test SMTP connection
function testSMTPConnection($config) {
    try {
        // Basic validation
        if (empty($config['smtp_host']) || empty($config['smtp_username']) || empty($config['smtp_password'])) {
            return ['success' => false, 'error' => 'Missing required SMTP settings'];
        }
        
        // Try to connect using fsockopen
        $host = $config['smtp_host'];
        $port = $config['smtp_port'] ?? 587;
        
        $connection = @fsockopen($host, $port, $errno, $errstr, 10);
        
        if (!$connection) {
            return ['success' => false, 'error' => "Cannot connect to {$host}:{$port} - {$errstr}"];
        }
        
        fclose($connection);
        
        return ['success' => true, 'message' => 'SMTP connection successful'];
        
    } catch (Exception $e) {
        return ['success' => false, 'error' => $e->getMessage()];
    }
}

// Send email - uses centralized email-sender.php
function sendEmailViaHandler($to, $subject, $body, $replyToEmail = null, $replyToName = null) {
    // Use the centralized sendEmail function from email-sender.php
    return sendEmail($to, $subject, $body, $replyToEmail, $replyToName);
}

// Log email
function logEmail($to, $subject, $status) {
    $logFile = __DIR__ . '/email-logs.json';
    $logs = [];
    
    if (file_exists($logFile)) {
        $logs = json_decode(file_get_contents($logFile), true) ?: [];
    }
    
    $logs[] = [
        'to' => $to,
        'subject' => $subject,
        'status' => $status,
        'date' => date('c')
    ];
    
    // Keep only last 100 logs
    if (count($logs) > 100) {
        $logs = array_slice($logs, -100);
    }
    
    file_put_contents($logFile, json_encode($logs, JSON_PRETTY_PRINT));
}

// Get email logs
function getEmailLogs() {
    $logFile = __DIR__ . '/email-logs.json';
    
    if (file_exists($logFile)) {
        return json_decode(file_get_contents($logFile), true) ?: [];
    }
    
    return [];
}

// Handle different API endpoints
$requestUri = $_SERVER['REQUEST_URI'];
$path = parse_url($requestUri, PHP_URL_PATH);

switch ($path) {
    case '/api/smtp-settings':
        handleSMTPSettings();
        break;
        
    case '/api/test-smtp':
        handleTestSMTP();
        break;
        
    case '/api/send-email':
        handleSendEmail();
        break;
        
    case '/api/email-logs':
        handleEmailLogs();
        break;
        
    default:
        http_response_code(404);
        echo json_encode(['error' => 'Endpoint not found']);
        break;
}

// Handle SMTP settings
function handleSMTPSettings() {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $config = loadSMTPConfig();
        echo json_encode($config);
        
    } elseif ($_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true);
        
        if (!$input) {
            http_response_code(400);
            echo json_encode(['error' => 'Invalid JSON input']);
            return;
        }
        
        $saved = saveSMTPConfig($input);
        
        if ($saved) {
            echo json_encode(['success' => true, 'message' => 'SMTP settings saved']);
        } else {
            http_response_code(500);
            echo json_encode(['error' => 'Failed to save settings']);
        }
    }
}

// Handle SMTP test
function handleTestSMTP() {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
        return;
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON input']);
        return;
    }
    
    $result = testSMTPConnection($input);
    echo json_encode($result);
}

// Handle send email
function handleSendEmail() {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
        return;
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON input']);
        return;
    }
    
    $required = ['to', 'subject', 'body', 'smtp_settings'];
    foreach ($required as $field) {
        if (!isset($input[$field])) {
            http_response_code(400);
            echo json_encode(['error' => "Missing required field: {$field}"]);
            return;
        }
    }
    
    $fromEmail = $input['smtp_settings']['from_email'] ?? 'noreply@tapasyareizen.nl';
    $fromName = $input['smtp_settings']['from_name'] ?? 'Tapasya Reizen';
    
    $result = sendEmailViaHandler(
        $input['to'],
        $input['subject'],
        $input['body'],
        $fromEmail,
        $fromName
    );
    
    echo json_encode($result);
}

// Handle email logs
function handleEmailLogs() {
    if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
        http_response_code(405);
        echo json_encode(['error' => 'Method not allowed']);
        return;
    }
    
    $logs = getEmailLogs();
    echo json_encode($logs);
}

// Form handler for contact forms
function handleContactForm() {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        return;
    }
    
    $name = $_POST['name'] ?? '';
    $email = $_POST['email'] ?? '';
    $phone = $_POST['phone'] ?? '';
    $message = $_POST['message'] ?? '';
    $tour = $_POST['tour'] ?? '';
    
    if (empty($name) || empty($email) || empty($message)) {
        echo json_encode(['success' => false, 'error' => 'Missing required fields']);
        return;
    }
    
    // Load SMTP settings
    $config = loadSMTPConfig();
    
    // Prepare email content
    $subject = 'New Contact Form Submission - Tapasya Reizen';
    $body = "
        <h2>New Contact Form Submission</h2>
        <p><strong>Name:</strong> {$name}</p>
        <p><strong>Email:</strong> {$email}</p>
        <p><strong>Phone:</strong> {$phone}</p>
        <p><strong>Tour Interest:</strong> {$tour}</p>
        <p><strong>Message:</strong></p>
        <p>{$message}</p>
        <hr>
        <p><small>Submitted at: " . date('Y-m-d H:i:s') . "</small></p>
    ";
    
    // Send email
    $result = sendEmailViaHandler(
        $config['to_email'] ?? 'info@tapasyareizen.nl',
        $subject,
        $body,
        $config['from_email'] ?? 'noreply@tapasyareizen.nl',
        $config['from_name'] ?? 'Tapasya Reizen'
    );
    
    echo json_encode($result);
}

// Handle contact form if accessed directly
if (strpos($_SERVER['REQUEST_URI'], 'form-handler.php') !== false) {
    handleContactForm();
}
?>
