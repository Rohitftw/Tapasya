<?php
/**
 * Newsletter Subscription Handler
 * Handles newsletter subscriptions with dual email system
 */

require_once __DIR__ . '/email-sender.php';
require_once __DIR__ . '/email-config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Method not allowed']);
    exit();
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid JSON data']);
    exit();
}

// Validate required fields
$email = isset($input['email']) ? trim($input['email']) : '';
$name = isset($input['name']) ? trim($input['name']) : '';

if (empty($email)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Email address is required']);
    exit();
}

// Validate email format
$email = filter_var($email, FILTER_SANITIZE_EMAIL);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Invalid email address']);
    exit();
}

// Process newsletter subscription
$result = processNewsletterSubscription($email, $name);

// Return result
echo json_encode($result);

/**
 * Process Newsletter Subscription
 */
function processNewsletterSubscription($email, $name = '') {
    // Get email configuration
    $config = getEmailConfig();
    $to = $config['to_email'] ?? 'info@tapasyareizen.nl';
    
    // Check if email already exists in newsletter list
    $newsletterFile = __DIR__ . '/newsletter-subscribers.json';
    $subscribers = [];
    
    if (file_exists($newsletterFile)) {
        $subscribers = json_decode(file_get_contents($newsletterFile), true) ?: [];
    }
    
    // Check if email already subscribed
    $emailExists = false;
    foreach ($subscribers as $subscriber) {
        if ($subscriber['email'] === $email) {
            $emailExists = true;
            break;
        }
    }
    
    if ($emailExists) {
        return ['success' => false, 'message' => 'This email is already subscribed to our newsletter'];
    }
    
    // Add to subscribers list
    $subscribers[] = [
        'email' => $email,
        'name' => $name,
        'subscribed_at' => date('Y-m-d H:i:s'),
        'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
        'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown'
    ];
    
    // Save subscribers list
    file_put_contents($newsletterFile, json_encode($subscribers, JSON_PRETTY_PRINT));
    
    // Send admin notification email
    $adminSubject = '📧 New Newsletter Subscription';
    $adminContent = '
        <h2>New Newsletter Subscription</h2>
        <p><strong>A new subscriber has joined the Tapasya Reizen newsletter!</strong></p>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">Subscriber Information</h3>
        <div class="info-row">
            <span class="info-label">Email:</span> ' . htmlspecialchars($email) . '
        </div>
        <div class="info-row">
            <span class="info-label">Name:</span> ' . htmlspecialchars($name ?: 'Not provided') . '
        </div>
        <div class="info-row">
            <span class="info-label">Subscribed:</span> ' . date('Y-m-d H:i:s') . '
        </div>
        <div class="info-row">
            <span class="info-label">Total Subscribers:</span> ' . count($subscribers) . '
        </div>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">Next Steps</h3>
        <ul>
            <li>Add subscriber to your email marketing platform</li>
            <li>Send welcome email sequence</li>
            <li>Include in next newsletter distribution</li>
        </ul>
    ';
    
    $adminBody = formatEmailBody($adminContent, 'Newsletter Subscription');
    $adminResult = sendEmail($to, $adminSubject, $adminBody, $email, $name ?: 'Newsletter Subscriber');
    
    // Send welcome email to subscriber
    $welcomeSubject = 'Welcome to Tapasya Reizen Newsletter! 🙏';
    $welcomeContent = '
        <h2>Welcome to Our Spiritual Journey Newsletter!</h2>
        <p>Dear ' . ($name ? htmlspecialchars($name) : 'Friend') . ',</p>
        <p>Thank you for subscribing to the Tapasya Reizen newsletter! We\'re thrilled to have you join our community of spiritual travelers and seekers.</p>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">What to Expect</h3>
        <ul>
            <li><strong>Monthly Spiritual Insights:</strong> Ancient wisdom, meditation tips, and spiritual teachings</li>
            <li><strong>Exclusive Tour Updates:</strong> Early access to new journeys and special offers</li>
            <li><strong>Traveler Stories:</strong> Inspiring experiences from fellow spiritual seekers</li>
            <li><strong>Cultural Highlights:</strong> Deep dives into sacred destinations and traditions</li>
            <li><strong>Special Events:</strong> Invitations to webinars, workshops, and gatherings</li>
        </ul>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">Your First Newsletter</h3>
        <p>You\'ll receive your first newsletter within the next 7 days, featuring:</p>
        <ul>
            <li>Upcoming spiritual journeys for 2025</li>
            <li>Tips for preparing for your first pilgrimage</li>
            <li>Exclusive subscriber-only tour discounts</li>
        </ul>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">Connect With Us</h3>
        <p>Follow us on social media for daily inspiration:</p>
        <ul>
            <li>📘 <a href="https://www.facebook.com/tapsyareizen" style="color: #8bab4c; text-decoration: none;">Facebook</a></li>
            <li>📷 <a href="https://www.instagram.com/tapasya_reizen/" style="color: #8bab4c; text-decoration: none;">Instagram</a></li>
            <li>💼 <a href="https://www.linkedin.com/posts/tapasya-studiereizen_activity-7196498585448783873-S09G" style="color: #8bab4c; text-decoration: none;">LinkedIn</a></li>
            <li>📺 <a href="https://www.youtube.com/channel/UCF7vWPrYpWJyBuboeIc6DLQ" style="color: #8bab4c; text-decoration: none;">YouTube</a></li>
            <li>🎵 <a href="https://www.tiktok.com/@tapasyareizen" style="color: #8bab4c; text-decoration: none;">TikTok</a></li>
            <li>✈️ <a href="https://www.tripadvisor.in/Attraction_Review-g304551-d26533604-Reviews-Tapasya_Reizen-New_Delhi_National_Capital_Territory_of_Delhi.html" style="color: #8bab4c; text-decoration: none;">TripAdvisor</a></li>
        </ul>
        
        <p style="margin-top: 20px;">If you have any questions about our spiritual journeys, feel free to contact us at <strong>info@tapasyareizen.nl</strong> or call <strong>+31629017471</strong>.</p>
        
        <p>May your spiritual journey be filled with peace, wisdom, and transformation.<br>
        <strong>With warm regards,<br>
        The Tapasya Reizen Team</strong></p>
        
        <div style="margin-top: 30px; padding: 20px; background: #f8f9fa; border-radius: 8px; border-left: 4px solid #8bab4c;">
            <p style="margin: 0; font-size: 14px; color: #666;">
                <strong>P.S.</strong> Keep an eye on your inbox for our exclusive subscriber welcome gift - a free spiritual travel guide!
            </p>
        </div>
    ';
    
    $welcomeBody = formatEmailBody($welcomeContent, 'Welcome to Our Newsletter');
    $welcomeResult = sendEmail($email, $welcomeSubject, $welcomeBody);
    
    if ($adminResult['success'] && $welcomeResult['success']) {
        // Log subscription
        logNewsletterSubscription($email, $name);
        return ['success' => true, 'message' => 'Successfully subscribed to newsletter! Check your email for confirmation.'];
    } else {
        return ['success' => false, 'message' => 'Subscription received but email delivery failed. Please try again.'];
    }
}

/**
 * Log newsletter subscription
 */
function logNewsletterSubscription($email, $name) {
    $logFile = 'newsletter-subscriptions.log';
    $logEntry = [
        'timestamp' => date('Y-m-d H:i:s'),
        'email' => $email,
        'name' => $name,
        'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
        'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown'
    ];
    
    $logLine = json_encode($logEntry) . "\n";
    file_put_contents($logFile, $logLine, FILE_APPEND | LOCK_EX);
}
?>
