<?php
// Load autoloader if available
if (file_exists(__DIR__ . '/vendor/autoload.php')) {
    require_once __DIR__ . '/vendor/autoload.php';
}

// If PHPMailer classes are not loaded, try direct include
if (!class_exists('PHPMailer\PHPMailer\PHPMailer')) {
    $phpmailerPath = __DIR__ . '/vendor/phpmailer/phpmailer/src/';
    if (file_exists($phpmailerPath . 'Exception.php')) {
        require_once $phpmailerPath . 'Exception.php';
    }
    if (file_exists($phpmailerPath . 'PHPMailer.php')) {
        require_once $phpmailerPath . 'PHPMailer.php';
    }
    if (file_exists($phpmailerPath . 'SMTP.php')) {
        require_once $phpmailerPath . 'SMTP.php';
    }
}

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit;
}

// Get JSON input
$input = file_get_contents('php://input');
$data = json_decode($input, true);

// Validate required fields
if (!isset($data['fullName']) || empty(trim($data['fullName']))) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Full name is required']);
    exit;
}

if (!isset($data['email']) || empty(trim($data['email']))) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Email is required']);
    exit;
}

if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid email format']);
    exit;
}

if (!isset($data['phone']) || empty(trim($data['phone']))) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Telephone number is required']);
    exit;
}

// SMTP Configuration
$smtpConfig = [
    'smtp_host' => 'smtp.hostinger.com',
    'smtp_port' => '465',
    'smtp_username' => 'info@tapasyareizen.nl',
    'smtp_password' => 'Tapasya@2025@#',
    'smtp_encryption' => 'ssl',
    'smtp_auth' => 'login',
    'from_email' => 'info@tapasyareizen.nl',
    'from_name' => 'Tapasya Reizen'
];

// Prepare email content
$toEmail = $smtpConfig['from_email'];
$subject = 'New Red Carpet Event Registration - Dhurandhar Premiere';

$message = "New registration received for Red Carpet Event - Dhurandhar Premiere\n\n";
$message .= "Registration Details:\n";
$message .= "===================\n\n";
$message .= "Name: " . htmlspecialchars($data['fullName']) . "\n";
$message .= "Telephone Number: " . htmlspecialchars($data['phone']) . "\n";
$message .= "Email Address: " . htmlspecialchars($data['email']) . "\n";
$message .= "Newsletter Signup: " . (isset($data['newsletter']) ? htmlspecialchars($data['newsletter']) : 'No') . "\n\n";

if (!empty($data['vacationDestination'])) {
    $message .= "Next Vacation Destination: " . htmlspecialchars($data['vacationDestination']) . "\n";
}

if (!empty($data['tourPreference'])) {
    $tourPref = $data['tourPreference'] === 'group' ? 'Group Tour' : 'Private Tour';
    $message .= "Tour Preference: " . htmlspecialchars($tourPref) . "\n";
}

if (!empty($data['travelPeriod']) && is_array($data['travelPeriod'])) {
    $periods = array_map(function($p) {
        $periodMap = [
            'january-march' => 'January - March',
            'april-june' => 'April - June',
            'july-september' => 'July - September',
            'october-december' => 'October - December'
        ];
        return $periodMap[$p] ?? $p;
    }, $data['travelPeriod']);
    $message .= "Preferred Travel Period(s) 2026: " . implode(', ', $periods) . "\n";
}

if (!empty($data['travelGroupSize'])) {
    $message .= "Travel Group Size: " . htmlspecialchars($data['travelGroupSize']) . " people\n";
}

$message .= "\n---\n";
$message .= "Submitted on: " . date('Y-m-d H:i:s') . "\n";

// HTML version of the email
$htmlMessage = "
<!DOCTYPE html>
<html>
<head>
    <meta charset='UTF-8'>
    <meta name='viewport' content='width=device-width, initial-scale=1.0'>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { 
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
            line-height: 1.6; 
            color: #333; 
            background-color: #f5f5f5;
            padding: 20px;
        }
        .email-wrapper {
            max-width: 600px;
            margin: 0 auto;
            background-color: #ffffff;
            border-radius: 12px;
            overflow: hidden;
            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
        }
        .header {
            background: linear-gradient(135deg, #f97316 0%, #fb923c 50%, #f97316 100%);
            padding: 40px 30px;
            text-align: center;
            color: white;
        }
        .header h2 {
            font-size: 28px;
            margin-bottom: 10px;
            font-weight: 700;
            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
        }
        .header p {
            font-size: 16px;
            opacity: 0.95;
            font-weight: 400;
        }
        .content {
            padding: 35px 30px;
            background-color: #ffffff;
        }
        .field {
            margin-bottom: 20px;
            padding: 15px;
            background-color: #f8f9fa;
            border-radius: 8px;
            border-left: 4px solid #f97316;
        }
        .label {
            font-weight: 600;
            color: #f97316;
            font-size: 13px;
            text-transform: uppercase;
            letter-spacing: 0.5px;
            margin-bottom: 5px;
        }
        .value {
            color: #1f2937;
            font-size: 16px;
            font-weight: 500;
        }
        .divider {
            height: 1px;
            background: linear-gradient(90deg, transparent, #e5e7eb, transparent);
            margin: 25px 0;
        }
        .footer {
            background-color: #1f2937;
            color: #9ca3af;
            padding: 25px 30px;
            text-align: center;
            font-size: 12px;
        }
        .footer a {
            color: #fb923c;
            text-decoration: none;
        }
        .footer a:hover {
            text-decoration: underline;
        }
        .badge {
            display: inline-block;
            padding: 5px 12px;
            background-color: #f97316;
            color: white;
            border-radius: 20px;
            font-size: 12px;
            font-weight: 600;
            margin-left: 8px;
        }
    </style>
</head>
<body>
    <div class='email-wrapper'>
        <div class='header'>
            <h2>🎬 New Red Carpet Event Registration</h2>
            <p>Dhurandhar Premiere - December 5th, 2025</p>
        </div>
        <div class='content'>
            <div class='field'>
                <div class='label'>👤 Name</div>
                <div class='value'>" . htmlspecialchars($data['fullName']) . "</div>
            </div>
            <div class='field'>
                <div class='label'>📞 Telephone Number</div>
                <div class='value'>" . htmlspecialchars($data['phone']) . "</div>
            </div>
            <div class='field'>
                <div class='label'>✉️ Email Address</div>
                <div class='value'>" . htmlspecialchars($data['email']) . "</div>
            </div>
            <div class='field'>
                <div class='label'>📰 Newsletter Signup</div>
                <div class='value'>" . (isset($data['newsletter']) && $data['newsletter'] === 'Yes' ? '<span class="badge">Subscribed</span>' : 'Not Subscribed') . "</div>
            </div>";

if (!empty($data['vacationDestination'])) {
    $htmlMessage .= "
            <div class='divider'></div>
            <div class='field'>
                <div class='label'>✈️ Next Vacation Destination</div>
                <div class='value'>" . htmlspecialchars($data['vacationDestination']) . "</div>
            </div>";
}

if (!empty($data['tourPreference'])) {
    $tourPref = $data['tourPreference'] === 'group' ? 'Group Tour' : 'Private Tour';
    $htmlMessage .= "
            <div class='field'>
                <div class='label'>🗺️ Tour Preference</div>
                <div class='value'>" . htmlspecialchars($tourPref) . "</div>
            </div>";
}

if (!empty($data['travelPeriod']) && is_array($data['travelPeriod'])) {
    $periods = array_map(function($p) {
        $periodMap = [
            'january-march' => 'January - March',
            'april-june' => 'April - June',
            'july-september' => 'July - September',
            'october-december' => 'October - December'
        ];
        return $periodMap[$p] ?? $p;
    }, $data['travelPeriod']);
    $htmlMessage .= "
            <div class='field'>
                <div class='label'>📅 Preferred Travel Period(s) 2026</div>
                <div class='value'>" . htmlspecialchars(implode(', ', $periods)) . "</div>
            </div>";
}

if (!empty($data['travelGroupSize'])) {
    $htmlMessage .= "
            <div class='field'>
                <div class='label'>👥 Travel Group Size</div>
                <div class='value'>" . htmlspecialchars($data['travelGroupSize']) . " people</div>
            </div>";
}

$htmlMessage .= "
        </div>
        <div class='footer'>
            <p><strong>Tapasya Reizen</strong></p>
            <p style='margin-top: 10px;'>Submitted on: " . date('F j, Y \a\t g:i A') . "</p>
            <p style='margin-top: 15px;'><a href='mailto:info@tapasyareizen.nl'>info@tapasyareizen.nl</a> | <a href='https://www.tapasyareizen.nl'>www.tapasyareizen.nl</a></p>
        </div>
    </div>
</body>
</html>";

// Use PHPMailer if available, otherwise fall back to mail() function
if (class_exists('PHPMailer\PHPMailer\PHPMailer')) {
    // PHPMailer is available
    $mail = new PHPMailer\PHPMailer\PHPMailer(true);
    
    try {
        // Server settings
        $mail->isSMTP();
        $mail->Host = $smtpConfig['smtp_host'];
        $mail->SMTPAuth = ($smtpConfig['smtp_auth'] === 'login');
        $mail->Username = $smtpConfig['smtp_username'];
        $mail->Password = $smtpConfig['smtp_password'];
        $mail->SMTPSecure = $smtpConfig['smtp_encryption'];
        $mail->Port = (int)$smtpConfig['smtp_port'];
        $mail->CharSet = 'UTF-8';
        
        // Recipients
        $mail->setFrom($smtpConfig['from_email'], $smtpConfig['from_name']);
        $mail->addAddress($toEmail);
        $mail->addReplyTo($data['email'], $data['fullName']);
        
        // Content
        $mail->isHTML(true);
        $mail->Subject = $subject;
        $mail->Body = $htmlMessage;
        $mail->AltBody = $message;
        
        $mail->send();
        
        // Send confirmation email to customer
        try {
            $customerMail = new PHPMailer\PHPMailer\PHPMailer(true);
            
            // Server settings
            $customerMail->isSMTP();
            $customerMail->Host = $smtpConfig['smtp_host'];
            $customerMail->SMTPAuth = ($smtpConfig['smtp_auth'] === 'login');
            $customerMail->Username = $smtpConfig['smtp_username'];
            $customerMail->Password = $smtpConfig['smtp_password'];
            $customerMail->SMTPSecure = $smtpConfig['smtp_encryption'];
            $customerMail->Port = (int)$smtpConfig['smtp_port'];
            $customerMail->CharSet = 'UTF-8';
            
            // Recipients
            $customerMail->setFrom($smtpConfig['from_email'], $smtpConfig['from_name']);
            $customerMail->addAddress($data['email'], $data['fullName']);
            
            // Content
            $customerMail->isHTML(true);
            $customerMail->Subject = 'Registration Confirmation - Red Carpet Event';
            
            $customerHtml = "
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset='UTF-8'>
                <meta name='viewport' content='width=device-width, initial-scale=1.0'>
                <style>
                    * { margin: 0; padding: 0; box-sizing: border-box; }
                    body { 
                        font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                        line-height: 1.7; 
                        color: #1f2937; 
                        background: linear-gradient(135deg, #f5f5f5 0%, #e5e7eb 100%);
                        padding: 30px 20px;
                    }
                    .email-wrapper {
                        max-width: 650px;
                        margin: 0 auto;
                        background-color: #ffffff;
                        border-radius: 16px;
                        overflow: hidden;
                        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
                    }
                    .header {
                        background: linear-gradient(135deg, #dc2626 0%, #991b1b 50%, #7f1d1d 100%);
                        padding: 60px 40px;
                        text-align: center;
                        color: white;
                        position: relative;
                        overflow: hidden;
                    }
                    .header::before {
                        content: '';
                        position: absolute;
                        top: -50%;
                        left: -50%;
                        width: 200%;
                        height: 200%;
                        background: radial-gradient(circle, rgba(255, 215, 0, 0.1) 0%, transparent 70%);
                        animation: pulse 3s ease-in-out infinite;
                    }
                    @keyframes pulse {
                        0%, 100% { transform: scale(1); opacity: 0.5; }
                        50% { transform: scale(1.1); opacity: 0.8; }
                    }
                    .header-content {
                        position: relative;
                        z-index: 1;
                    }
                    .header .icon {
                        font-size: 64px;
                        margin-bottom: 20px;
                        display: block;
                        filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.3));
                    }
                    .header h1 {
                        font-size: 36px;
                        margin-bottom: 12px;
                        font-weight: 700;
                        text-shadow: 0 3px 6px rgba(0, 0, 0, 0.3);
                        letter-spacing: 0.5px;
                    }
                    .header p {
                        font-size: 18px;
                        opacity: 0.95;
                        font-weight: 400;
                    }
                    .content {
                        padding: 50px 40px;
                        background-color: #ffffff;
                    }
                    .greeting {
                        font-size: 20px;
                        color: #1f2937;
                        margin-bottom: 25px;
                        font-weight: 600;
                        border-left: 4px solid #dc2626;
                        padding-left: 15px;
                    }
                    .message {
                        color: #4b5563;
                        margin-bottom: 30px;
                        font-size: 17px;
                        line-height: 1.8;
                    }
                    .message strong {
                        color: #dc2626;
                        font-weight: 700;
                    }
                    .info-box {
                        background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
                        padding: 35px;
                        border-radius: 12px;
                        margin: 30px 0;
                        border: 2px solid #dc2626;
                        box-shadow: 0 4px 12px rgba(220, 38, 38, 0.15);
                    }
                    .info-box h3 {
                        color: #dc2626;
                        font-size: 22px;
                        margin-bottom: 25px;
                        font-weight: 700;
                        display: flex;
                        align-items: center;
                        gap: 10px;
                    }
                    .info-item {
                        margin-bottom: 18px;
                        padding-bottom: 18px;
                        border-bottom: 1px solid rgba(220, 38, 38, 0.2);
                        display: block;
                    }
                    .info-item:last-child {
                        border-bottom: none;
                        margin-bottom: 0;
                        padding-bottom: 0;
                    }
                    .info-label {
                        font-weight: 700;
                        color: #991b1b;
                        font-size: 11px;
                        text-transform: uppercase;
                        letter-spacing: 1px;
                        margin-bottom: 8px;
                        display: block;
                        line-height: 1.4;
                    }
                    .info-value {
                        color: #1f2937;
                        font-size: 17px;
                        font-weight: 600;
                        display: block;
                        line-height: 1.5;
                        word-wrap: break-word;
                    }
                    .highlight-box {
                        background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
                        padding: 25px;
                        border-radius: 10px;
                        margin: 30px 0;
                        border-left: 5px solid #f97316;
                        box-shadow: 0 3px 10px rgba(249, 115, 22, 0.1);
                    }
                    .highlight-box p {
                        color: #92400e;
                        font-size: 16px;
                        font-weight: 500;
                        margin: 0;
                    }
                    .cta-box {
                        background: linear-gradient(135deg, #dc2626 0%, #991b1b 100%);
                        padding: 30px;
                        border-radius: 12px;
                        margin: 35px 0;
                        text-align: center;
                        box-shadow: 0 6px 20px rgba(220, 38, 38, 0.3);
                    }
                    .cta-box p {
                        margin: 0;
                        color: #ffffff;
                        font-weight: 700;
                        font-size: 18px;
                        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
                    }
                    .signature {
                        margin-top: 40px;
                        padding-top: 30px;
                        border-top: 2px solid #e5e7eb;
                    }
                    .signature p {
                        color: #4b5563;
                        font-size: 16px;
                        margin-bottom: 8px;
                    }
                    .signature strong {
                        color: #dc2626;
                        font-size: 20px;
                        font-weight: 700;
                    }
                    .footer {
                        background: linear-gradient(135deg, #1f2937 0%, #111827 100%);
                        color: #9ca3af;
                        padding: 40px;
                        text-align: center;
                        font-size: 14px;
                    }
                    .footer .logo {
                        font-size: 22px;
                        font-weight: 700;
                        color: #fbbf24;
                        margin-bottom: 15px;
                        text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
                    }
                    .footer a {
                        color: #fbbf24;
                        text-decoration: none;
                        font-weight: 600;
                        transition: color 0.3s;
                    }
                    .footer a:hover {
                        color: #facc15;
                        text-decoration: underline;
                    }
                    .footer p {
                        margin: 8px 0;
                    }
                    @media only screen and (max-width: 600px) {
                        .content { padding: 30px 20px; }
                        .header { padding: 40px 25px; }
                        .header h1 { font-size: 28px; }
                        .info-box { padding: 25px 20px; }
                    }
                </style>
            </head>
            <body>
                <div class='email-wrapper'>
                    <div class='header'>
                        <div class='header-content'>
                            <div class='icon'>🎬</div>
                            <h1>Registration Confirmed!</h1>
                            <p>You're all set for the Red Carpet Event</p>
                        </div>
                    </div>
                    <div class='content'>
                        <div class='greeting'>Dear " . htmlspecialchars($data['fullName']) . ",</div>
                        
                        <div class='message'>
                            Thank you for registering for the <strong>Red Carpet Event - Dhurandhar Premiere</strong>! We're absolutely thrilled to have you join us for this spectacular Bollywood movie premiere celebration.
                        </div>
                        
                        <div class='info-box'>
                            <h3>📋 Your Registration Details</h3>
                            <div class='info-item'>
                                <div class='info-label'>🎭 Event Name</div>
                                <div class='info-value'>Red Carpet Event - Premiere of Bollywood Movie \"Dhurandhar\"</div>
                            </div>
                            <div class='info-item'>
                                <div class='info-label'>📅 Event Date</div>
                                <div class='info-value'>December 5th, 2025</div>
                            </div>
                            <div class='info-item'>
                                <div class='info-label'>👤 Your Name</div>
                                <div class='info-value'>" . htmlspecialchars($data['fullName']) . "</div>
                            </div>
                            <div class='info-item'>
                                <div class='info-label'>✉️ Email Address</div>
                                <div class='info-value'>" . htmlspecialchars($data['email']) . "</div>
                            </div>
                            <div class='info-item'>
                                <div class='info-label'>📞 Phone Number</div>
                                <div class='info-value'>" . htmlspecialchars($data['phone']) . "</div>
                            </div>
                        </div>
                        
                        <div class='highlight-box'>
                            <p>✨ <strong>What's Next?</strong> We will contact you soon with more details about the event, including venue information, timings, dress code reminders, and what to expect at this glamorous evening.</p>
                        </div>
                        
                        <div class='message'>
                            If you have any questions in the meantime, please feel free to reach out to us. We're here to make sure you have an unforgettable experience!
                        </div>
                        
                        <div class='cta-box'>
                            <p>We look forward to seeing you at the event! 🎬✨</p>
                        </div>
                        
                        <div class='signature'>
                            <p>Best regards,</p>
                            <strong>Tapasya Reizen Team</strong>
                        </div>
                    </div>
                    <div class='footer'>
                        <div class='logo'>Tapasya Reizen</div>
                        <p><a href='https://www.tapasyareizen.nl'>www.tapasyareizen.nl</a></p>
                        <p style='margin-top: 12px;'>For questions, contact us at <a href='mailto:info@tapasyareizen.nl'>info@tapasyareizen.nl</a></p>
                        <p style='margin-top: 20px; font-size: 12px; color: #6b7280;'>© 2025 Tapasya Reizen. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>";
            
            $customerMail->Body = $customerHtml;
            $customerMail->AltBody = "Registration Confirmed!\n\nDear " . $data['fullName'] . ",\n\nThank you for registering for the Red Carpet Event - Dhurandhar Premiere!\n\nEvent: Red Carpet Event - Premiere of Bollywood Movie \"Dhurandhar\"\nDate: December 5th, 2025\n\nWe will contact you soon with more details about the event.\n\nBest regards,\nTapasya Reizen Team";
            
            $customerMail->send();
        } catch (\Exception $e) {
            // Log error but don't fail the main registration
            error_log('Customer confirmation email error: ' . $customerMail->ErrorInfo);
            error_log('Customer email exception: ' . $e->getMessage());
        }
        
        // Send newsletter welcome email if user subscribed
        $newsletterSubscribed = isset($data['newsletter']) && $data['newsletter'] === 'Yes';
        if ($newsletterSubscribed) {
            try {
                $newsletterMail = new PHPMailer\PHPMailer\PHPMailer(true);
                
                // Server settings
                $newsletterMail->isSMTP();
                $newsletterMail->Host = $smtpConfig['smtp_host'];
                $newsletterMail->SMTPAuth = ($smtpConfig['smtp_auth'] === 'login');
                $newsletterMail->Username = $smtpConfig['smtp_username'];
                $newsletterMail->Password = $smtpConfig['smtp_password'];
                $newsletterMail->SMTPSecure = $smtpConfig['smtp_encryption'];
                $newsletterMail->Port = (int)$smtpConfig['smtp_port'];
                $newsletterMail->CharSet = 'UTF-8';
                
                // Recipients
                $newsletterMail->setFrom($smtpConfig['from_email'], $smtpConfig['from_name']);
                $newsletterMail->addAddress($data['email'], $data['fullName']);
                
                // Content
                $newsletterMail->isHTML(true);
                $newsletterMail->Subject = 'Welcome to Tapasya Reizen Newsletter!';
                
                $newsletterHtml = "
                <!DOCTYPE html>
                <html>
                <head>
                    <meta charset='UTF-8'>
                    <meta name='viewport' content='width=device-width, initial-scale=1.0'>
                    <style>
                        * { margin: 0; padding: 0; box-sizing: border-box; }
                        body { 
                            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                            line-height: 1.6; 
                            color: #333; 
                            background-color: #f5f5f5;
                            padding: 20px;
                        }
                        .email-wrapper {
                            max-width: 600px;
                            margin: 0 auto;
                            background-color: #ffffff;
                            border-radius: 12px;
                            overflow: hidden;
                            box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
                        }
                        .header {
                            background: linear-gradient(135deg, #f97316 0%, #fb923c 50%, #f97316 100%);
                            padding: 50px 30px;
                            text-align: center;
                            color: white;
                        }
                        .header .icon {
                            font-size: 64px;
                            margin-bottom: 20px;
                        }
                        .header h1 {
                            font-size: 28px;
                            margin-bottom: 10px;
                            font-weight: 700;
                            text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
                        }
                        .content {
                            padding: 40px 30px;
                            background-color: #ffffff;
                        }
                        .greeting {
                            font-size: 18px;
                            color: #1f2937;
                            margin-bottom: 20px;
                            font-weight: 500;
                        }
                        .message {
                            color: #4b5563;
                            margin-bottom: 25px;
                            font-size: 16px;
                        }
                        .benefits-box {
                            background: linear-gradient(135deg, #fff7ed 0%, #ffedd5 100%);
                            padding: 25px;
                            border-radius: 10px;
                            margin: 25px 0;
                            border: 2px solid #f97316;
                        }
                        .benefits-box h3 {
                            color: #f97316;
                            font-size: 18px;
                            margin-bottom: 15px;
                            font-weight: 700;
                        }
                        .benefits-list {
                            list-style: none;
                        }
                        .benefits-list li {
                            padding: 10px 0;
                            padding-left: 30px;
                            position: relative;
                            color: #1f2937;
                            font-size: 15px;
                        }
                        .benefits-list li:before {
                            content: '✓';
                            position: absolute;
                            left: 0;
                            color: #f97316;
                            font-weight: bold;
                            font-size: 18px;
                        }
                        .footer {
                            background-color: #1f2937;
                            color: #9ca3af;
                            padding: 30px;
                            text-align: center;
                            font-size: 12px;
                        }
                        .footer a {
                            color: #fb923c;
                            text-decoration: none;
                            font-weight: 500;
                        }
                        .footer .logo {
                            font-size: 18px;
                            font-weight: 700;
                            color: #fb923c;
                            margin-bottom: 10px;
                        }
                    </style>
                </head>
                <body>
                    <div class='email-wrapper'>
                        <div class='header'>
                            <div class='icon'>📬</div>
                            <h1>Welcome to Tapasya Reizen Newsletter!</h1>
                        </div>
                        <div class='content'>
                            <div class='greeting'>Dear " . htmlspecialchars($data['fullName']) . ",</div>
                            <div class='message'>
                                Thank you for subscribing to our newsletter! We're excited to have you join our community of travel enthusiasts.
                            </div>
                            <div class='benefits-box'>
                                <h3>🎁 What You'll Receive:</h3>
                                <ul class='benefits-list'>
                                    <li>Exclusive travel deals and special offers</li>
                                    <li>Updates about upcoming events and premieres</li>
                                    <li>Travel tips and destination guides</li>
                                    <li>Early access to special promotions</li>
                                    <li>Insider information about new tour packages</li>
                                </ul>
                            </div>
                            <div class='message'>
                                We look forward to helping you plan your next amazing journey and sharing exciting travel opportunities with you!
                            </div>
                            <p style='margin-top: 30px; color: #4b5563;'>
                                Best regards,<br>
                                <strong style='color: #f97316; font-size: 18px;'>Tapasya Reizen Team</strong>
                            </p>
                        </div>
                        <div class='footer'>
                            <div class='logo'>Tapasya Reizen</div>
                            <p style='margin-top: 10px;'><a href='https://www.tapasyareizen.nl'>www.tapasyareizen.nl</a></p>
                            <p style='margin-top: 15px; font-size: 11px;'>If you did not subscribe to this newsletter, please ignore this email.</p>
                        </div>
                    </div>
                </body>
                </html>";
                
                $newsletterMail->Body = $newsletterHtml;
                $newsletterMail->AltBody = "Welcome to Tapasya Reizen Newsletter!\n\nDear " . $data['fullName'] . ",\n\nThank you for subscribing to our newsletter! You'll receive exclusive travel deals, event updates, and travel tips.\n\nBest regards,\nTapasya Reizen Team";
                
                $newsletterMail->send();
            } catch (\Exception $e) {
                // Log error but don't fail the main registration
                error_log('Newsletter email error: ' . $newsletterMail->ErrorInfo);
            }
        }
        
        $successMessage = 'Thank you! Your registration has been submitted successfully. A confirmation email has been sent to your inbox.';
        if ($newsletterSubscribed) {
            $successMessage .= ' You have also been subscribed to our newsletter!';
        }
        
        echo json_encode([
            'success' => true,
            'message' => $successMessage
        ]);
    } catch (\Exception $e) {
        error_log('PHPMailer Error: ' . $mail->ErrorInfo);
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to send email. Please try again later.'
        ]);
    }
} else {
    // Fallback to mail() function with SMTP configuration
    // Note: This requires proper mail server configuration
    $headers = "MIME-Version: 1.0\r\n";
    $headers .= "Content-Type: text/html; charset=UTF-8\r\n";
    $headers .= "From: " . $smtpConfig['from_name'] . " <" . $smtpConfig['from_email'] . ">\r\n";
    $headers .= "Reply-To: " . $data['email'] . "\r\n";
    
    if (mail($toEmail, $subject, $htmlMessage, $headers)) {
        // Send confirmation email to customer (fallback method)
        $customerSubject = 'Registration Confirmation - Red Carpet Event';
        $customerMessage = "Registration Confirmed!\n\nDear " . $data['fullName'] . ",\n\nThank you for registering for the Red Carpet Event - Dhurandhar Premiere!\n\nEvent: Red Carpet Event - Premiere of Bollywood Movie \"Dhurandhar\"\nDate: December 5th, 2025\n\nWe will contact you soon with more details about the event.\n\nBest regards,\nTapasya Reizen Team";
        $customerHeaders = "MIME-Version: 1.0\r\n";
        $customerHeaders .= "Content-Type: text/html; charset=UTF-8\r\n";
        $customerHeaders .= "From: " . $smtpConfig['from_name'] . " <" . $smtpConfig['from_email'] . ">\r\n";
        mail($data['email'], $customerSubject, $customerMessage, $customerHeaders);
        
        // Send newsletter welcome email if user subscribed (fallback method)
        $newsletterSubscribed = isset($data['newsletter']) && $data['newsletter'] === 'Yes';
        if ($newsletterSubscribed) {
            $newsletterSubject = 'Welcome to Tapasya Reizen Newsletter!';
            $newsletterMessage = "Welcome to Tapasya Reizen Newsletter!\n\nDear " . $data['fullName'] . ",\n\nThank you for subscribing to our newsletter! You'll receive exclusive travel deals, event updates, and travel tips.\n\nBest regards,\nTapasya Reizen Team";
            $newsletterHeaders = "MIME-Version: 1.0\r\n";
            $newsletterHeaders .= "Content-Type: text/html; charset=UTF-8\r\n";
            $newsletterHeaders .= "From: " . $smtpConfig['from_name'] . " <" . $smtpConfig['from_email'] . ">\r\n";
            mail($data['email'], $newsletterSubject, $newsletterMessage, $newsletterHeaders);
        }
        
        $successMessage = 'Thank you! Your registration has been submitted successfully. We will contact you soon.';
        if ($newsletterSubscribed) {
            $successMessage .= ' You have been subscribed to our newsletter!';
        }
        
        echo json_encode([
            'success' => true,
            'message' => $successMessage
        ]);
    } else {
        error_log('Mail function failed');
        http_response_code(500);
        echo json_encode([
            'success' => false,
            'message' => 'Failed to send email. Please try again later.'
        ]);
    }
}
?>

