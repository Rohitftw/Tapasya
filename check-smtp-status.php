<?php
/**
 * SMTP Status Checker
 * Diagnoses the current SMTP configuration status
 */

require_once __DIR__ . '/email-config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$status = [
    'smtp_configured' => false,
    'smtp_working' => false,
    'current_method' => 'PHP mail()',
    'config_file_exists' => false,
    'phpmailer_available' => false,
    'config' => null,
    'issues' => [],
    'recommendations' => []
];

// Check if config file exists
$configFile = __DIR__ . '/smtp-config.json';
$status['config_file_exists'] = file_exists($configFile);

// Load configuration
$config = getEmailConfig();
$status['config'] = [
    'smtp_host' => $config['smtp_host'] ?? '',
    'smtp_port' => $config['smtp_port'] ?? 587,
    'smtp_username' => $config['smtp_username'] ?? '',
    'smtp_encryption' => $config['smtp_encryption'] ?? 'tls',
    'from_email' => $config['from_email'] ?? '',
    'from_name' => $config['from_name'] ?? ''
];

// Check if PHPMailer is available
if (file_exists(__DIR__ . '/vendor/autoload.php')) {
    require_once __DIR__ . '/vendor/autoload.php';
    $status['phpmailer_available'] = class_exists('PHPMailer\PHPMailer\PHPMailer');
}

// Check if SMTP is configured
if (!empty($config['smtp_host']) && !empty($config['smtp_username']) && !empty($config['smtp_password'])) {
    $status['smtp_configured'] = true;
    $status['current_method'] = 'SMTP';
    
    // Try to test connection
    try {
        $host = $config['smtp_host'];
        $port = $config['smtp_port'] ?? 587;
        
        $connection = @fsockopen($host, $port, $errno, $errstr, 5);
        
        if ($connection) {
            fclose($connection);
            $status['smtp_working'] = true;
            $status['message'] = 'SMTP is configured and connection test successful!';
        } else {
            $status['issues'][] = "Cannot connect to SMTP server {$host}:{$port} - {$errstr}";
            $status['recommendations'][] = 'Check your SMTP host and port settings';
            $status['recommendations'][] = 'Verify your firewall allows outbound connections on port ' . $port;
        }
    } catch (Exception $e) {
        $status['issues'][] = 'Connection test failed: ' . $e->getMessage();
    }
} else {
    $status['smtp_configured'] = false;
    $status['current_method'] = 'PHP mail() (fallback)';
    
    if (empty($config['smtp_host'])) {
        $status['issues'][] = 'SMTP host is not configured';
    }
    if (empty($config['smtp_username'])) {
        $status['issues'][] = 'SMTP username is not configured';
    }
    if (empty($config['smtp_password'])) {
        $status['issues'][] = 'SMTP password is not configured';
    }
    
    $status['recommendations'][] = 'Configure SMTP settings to use proper email delivery';
    $status['recommendations'][] = 'Visit smtp-settings.html to configure SMTP';
}

// Check email logs to see what method is actually being used
$logFile = __DIR__ . '/email-logs.json';
if (file_exists($logFile)) {
    $logs = json_decode(file_get_contents($logFile), true) ?: [];
    if (!empty($logs)) {
        $lastLog = end($logs);
        $status['last_email_method'] = $lastLog['method'] ?? 'unknown';
        $status['last_email_status'] = $lastLog['status'] ?? 'unknown';
        $status['last_email_date'] = $lastLog['date'] ?? 'unknown';
    }
}

// Final message
if ($status['smtp_configured'] && $status['smtp_working']) {
    $status['message'] = '✅ SMTP is configured and working!';
} elseif ($status['smtp_configured'] && !$status['smtp_working']) {
    $status['message'] = '⚠️ SMTP is configured but connection test failed';
} else {
    $status['message'] = '❌ SMTP is not configured. Using PHP mail() fallback.';
}

echo json_encode($status, JSON_PRETTY_PRINT);
?>

