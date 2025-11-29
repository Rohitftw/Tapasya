<?php
/**
 * Email Sender
 * Handles sending emails using PHPMailer with SMTP
 */

// Check if PHPMailer is available
if (file_exists(__DIR__ . '/vendor/autoload.php')) {
    require_once __DIR__ . '/vendor/autoload.php';
}

use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require_once __DIR__ . '/email-config.php';

/**
 * Send email using SMTP
 * 
 * @param string $to Recipient email address
 * @param string $subject Email subject
 * @param string $body Email body (HTML)
 * @param string $replyToEmail Reply-to email address
 * @param string $replyToName Reply-to name
 * @return array Result with success status and message
 */
function sendEmail($to, $subject, $body, $replyToEmail = null, $replyToName = null) {
    $config = getEmailConfig();
    
    // Check if SMTP is configured
    if (empty($config['smtp_host']) || empty($config['smtp_username'])) {
        // Fall back to basic PHP mail()
        return sendBasicEmail($to, $subject, $body, $replyToEmail, $replyToName, $config);
    }
    
    // Check if PHPMailer is available
    if (!class_exists('PHPMailer\PHPMailer\PHPMailer')) {
        // Fall back to basic PHP mail()
        return sendBasicEmail($to, $subject, $body, $replyToEmail, $replyToName, $config);
    }
    
    try {
        $mail = new PHPMailer(true);
        
        // Server settings
        $mail->isSMTP();
        $mail->Host = $config['smtp_host'];
        $mail->SMTPAuth = true;
        $mail->Username = $config['smtp_username'];
        $mail->Password = $config['smtp_password'];
        $mail->SMTPSecure = $config['smtp_encryption'] === 'ssl' ? PHPMailer::ENCRYPTION_SMTPS : PHPMailer::ENCRYPTION_STARTTLS;
        $mail->Port = $config['smtp_port'];
        
        // Set timeout
        $mail->Timeout = 30;
        
        // Recipients
        $mail->setFrom($config['from_email'], $config['from_name']);
        $mail->addAddress($to);
        
        // Reply-to
        if ($replyToEmail) {
            $mail->addReplyTo($replyToEmail, $replyToName ?? '');
        }
        
        // Content
        $mail->isHTML(true);
        $mail->CharSet = 'UTF-8';
        $mail->Subject = $subject;
        $mail->Body = $body;
        
        // Alternative plain text body
        $mail->AltBody = strip_tags($body);
        
        // Send email
        $mail->send();
        
        // Log success
        logEmail($to, $subject, 'sent', 'SMTP');
        
        return [
            'success' => true,
            'message' => 'Email sent successfully'
        ];
        
    } catch (Exception $e) {
        // Log error
        $errorMessage = isset($mail) && !empty($mail->ErrorInfo) ? $mail->ErrorInfo : $e->getMessage();
        logEmail($to, $subject, 'failed', 'SMTP - ' . $errorMessage);
        
        return [
            'success' => false,
            'message' => 'Failed to send email: ' . $errorMessage
        ];
    }
}

/**
 * Send email using basic PHP mail() function
 * Fallback when SMTP is not configured
 */
function sendBasicEmail($to, $subject, $body, $replyToEmail, $replyToName, $config) {
    $headers = [
        'MIME-Version: 1.0',
        'Content-type: text/html; charset=UTF-8',
        'From: ' . $config['from_name'] . ' <' . $config['from_email'] . '>',
        'X-Mailer: PHP/' . phpversion()
    ];
    
    if ($replyToEmail) {
        $headers[] = 'Reply-To: ' . ($replyToName ? $replyToName . ' <' . $replyToEmail . '>' : $replyToEmail);
    }
    
    $result = mail($to, $subject, $body, implode("\r\n", $headers));
    
    if ($result) {
        logEmail($to, $subject, 'sent', 'PHP mail()');
        return ['success' => true, 'message' => 'Email sent successfully'];
    } else {
        logEmail($to, $subject, 'failed', 'PHP mail()');
        return ['success' => false, 'message' => 'Failed to send email'];
    }
}

/**
 * Log email sending attempt
 */
function logEmail($to, $subject, $status, $method = '') {
    $logFile = __DIR__ . '/email-logs.json';
    $logs = [];
    
    if (file_exists($logFile)) {
        $logs = json_decode(file_get_contents($logFile), true) ?: [];
    }
    
    $logs[] = [
        'to' => $to,
        'subject' => $subject,
        'status' => $status,
        'method' => $method,
        'date' => date('c'),
        'timestamp' => time()
    ];
    
    // Keep only last 100 logs
    if (count($logs) > 100) {
        $logs = array_slice($logs, -100);
    }
    
    file_put_contents($logFile, json_encode($logs, JSON_PRETTY_PRINT));
}

/**
 * Format email body with header and footer
 */
function formatEmailBody($content, $title = '') {
    $config = getEmailConfig();
    
    $html = '
    <!DOCTYPE html>
    <html lang="nl">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <style>
            body {
                font-family: Arial, sans-serif;
                line-height: 1.6;
                color: #333;
                max-width: 600px;
                margin: 0 auto;
                padding: 20px;
            }
            .header {
                background: linear-gradient(135deg, #8bab4c 0%, #6a8a3a 100%);
                color: white;
                padding: 30px 20px;
                text-align: center;
                border-radius: 10px 10px 0 0;
            }
            .header h1 {
                margin: 0;
                font-size: 24px;
            }
            .content {
                background: #ffffff;
                padding: 30px 20px;
                border: 1px solid #e0e0e0;
            }
            .footer {
                background: #f8f8f8;
                padding: 20px;
                text-align: center;
                font-size: 12px;
                color: #666;
                border-radius: 0 0 10px 10px;
            }
            .info-row {
                margin: 10px 0;
                padding: 10px;
                background: #f9f9f9;
                border-left: 3px solid #8bab4c;
            }
            .info-label {
                font-weight: bold;
                color: #8bab4c;
            }
        </style>
    </head>
    <body>
        <div class="header">
            <h1>🕉️ Tapasya Reizen</h1>
            ' . ($title ? '<p>' . htmlspecialchars($title) . '</p>' : '') . '
        </div>
        <div class="content">
            ' . $content . '
        </div>
        <div class="footer">
            <p><strong>Tapasya Reizen</strong></p>
            <p>Email: info@tapasyareizen.nl</p>
            <p>Spiritual Journey Experts</p>
            <p style="margin-top: 15px; font-size: 11px;">
                This email was sent from the Tapasya Reizen website contact system.
            </p>
        </div>
    </body>
    </html>
    ';
    
    return $html;
}
?>

