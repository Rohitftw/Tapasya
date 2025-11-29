<?php
/**
 * Unified Form Handler
 * Handles all three unified forms: Contact, Booking, and Plan My Journey
 */

require_once __DIR__ . '/email-sender.php';
require_once __DIR__ . '/email-config.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// Only allow POST requests
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Method not allowed']);
    exit();
}

// Get JSON input
$input = json_decode(file_get_contents('php://input'), true);

if (!$input) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid JSON input']);
    exit();
}

$formType = $input['form_type'] ?? '';
$data = $input['data'] ?? [];

// Validate form type
if (!in_array($formType, ['contact', 'booking', 'plan_journey', 'chatbot_inquiry'])) {
    http_response_code(400);
    echo json_encode(['error' => 'Invalid form type']);
    exit();
}

// Process form based on type
switch ($formType) {
    case 'contact':
        $result = processContactForm($data);
        break;
    case 'booking':
        $result = processBookingForm($data);
        break;
    case 'plan_journey':
        $result = processPlanJourneyForm($data);
        break;
    case 'chatbot_inquiry':
        $result = processChatbotInquiry($data);
        break;
    default:
        $result = ['success' => false, 'message' => 'Unknown form type'];
}

// Return result
echo json_encode($result);

/**
 * Process Contact Form
 */
function processContactForm($data) {
    $required = ['name', 'email', 'message'];
    
    // Validate required fields
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: {$field}"];
        }
    }
    
    // Validate email
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        return ['success' => false, 'message' => 'Invalid email address'];
    }
    
    // Get email configuration
    $config = getEmailConfig();
    $to = $config['to_email'] ?? 'info@tapasyareizen.nl';
    $subject = 'New Contact Form Submission - ' . ($data['subject'] ?? 'General Inquiry');
    
    // Prepare email content
    $content = '
        <h2>New Contact Form Submission</h2>
        <div class="info-row">
            <span class="info-label">Name:</span> ' . htmlspecialchars($data['name']) . '
        </div>
        <div class="info-row">
            <span class="info-label">Email:</span> ' . htmlspecialchars($data['email']) . '
        </div>
        <div class="info-row">
            <span class="info-label">Phone:</span> ' . htmlspecialchars($data['phone'] ?? 'Not provided') . '
        </div>
        <div class="info-row">
            <span class="info-label">Subject:</span> ' . htmlspecialchars($data['subject'] ?? 'General Inquiry') . '
        </div>
        <div class="info-row">
            <span class="info-label">Message:</span><br>
            ' . nl2br(htmlspecialchars($data['message'])) . '
        </div>
        <div class="info-row">
            <span class="info-label">Newsletter:</span> ' . (isset($data['newsletter']) ? 'Yes' : 'No') . '
        </div>
        <div class="info-row">
            <span class="info-label">Submitted:</span> ' . date('Y-m-d H:i:s') . '
        </div>
    ';
    
    $body = formatEmailBody($content, 'Contact Form Submission');
    
    // Send admin email
    $adminResult = sendEmail($to, $subject, $body, $data['email'], $data['name']);
    
    // Send client confirmation email
    $clientSubject = 'Thank you for contacting Tapasya Reizen!';
    $clientContent = '
        <h2>Thank you for your inquiry!</h2>
        <p>Dear ' . htmlspecialchars($data['name']) . ',</p>
        <p>Thank you for reaching out to Tapasya Reizen. We have received your message and will get back to you within 24 hours.</p>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">Your Inquiry Details</h3>
        <div class="info-row">
            <span class="info-label">Subject:</span> ' . htmlspecialchars($data['subject'] ?? 'General Inquiry') . '
        </div>
        <div class="info-row">
            <span class="info-label">Message:</span><br>
            ' . nl2br(htmlspecialchars($data['message'])) . '
        </div>
        <div class="info-row">
            <span class="info-label">Submitted:</span> ' . date('Y-m-d H:i:s') . '
        </div>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">What happens next?</h3>
        <ul>
            <li>Our team will review your inquiry</li>
            <li>We will contact you within 24 hours</li>
            <li>We will provide detailed information about our spiritual journeys</li>
            <li>We will help you plan your perfect spiritual experience</li>
        </ul>
        
        <p style="margin-top: 20px;">If you have any urgent questions, please call us at +31629017471.</p>
        
        <p>With warm regards,<br>
        <strong>The Tapasya Reizen Team</strong></p>
    ';
    
    $clientBody = formatEmailBody($clientContent, 'Thank you for your inquiry');
    $clientResult = sendEmail($data['email'], $clientSubject, $clientBody);
    
    if ($adminResult['success'] && $clientResult['success']) {
        // Log submission
        logFormSubmission('contact', $data);
        return ['success' => true, 'message' => 'Contact form submitted successfully. Check your email for confirmation.'];
    } else {
        return ['success' => false, 'message' => 'Form submitted but email delivery failed. Please try again or contact us directly.'];
    }
}

/**
 * Process Booking Form
 */
function processBookingForm($data) {
    $required = ['name', 'email'];
    
    // Validate required fields
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: {$field}"];
        }
    }
    
    // Validate email
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        return ['success' => false, 'message' => 'Invalid email address'];
    }
    
    $tourSlug = $data['tour'] ?? '';
    $tourLabel = $data['tour_label'] ?? $data['tour_name'] ?? '';

    if (empty($tourLabel) && !empty($tourSlug)) {
        $tourLabel = ucwords(str_replace(['-', '_'], ' ', $tourSlug));
    }

    if (empty($tourSlug) && !empty($tourLabel)) {
        $tourSlug = strtolower(preg_replace('/[^a-z0-9]+/i', '-', $tourLabel));
    }

    if (empty($tourSlug)) {
        $tourSlug = 'custom-tour';
    }

    if (empty($tourLabel)) {
        $tourLabel = 'Custom Tour Inquiry';
    }

    $data['tour'] = $tourSlug;
    $data['tour_label'] = $tourLabel;

    // Get email configuration
    $config = getEmailConfig();
    $to = $config['to_email'] ?? 'info@tapasyareizen.nl';
    $subject = '🎫 New Booking Request - ' . $tourLabel;
    
    // Prepare email content
    $content = '
        <h2>New Booking Request</h2>
        <div class="info-row">
            <span class="info-label">Tour:</span> <strong>' . htmlspecialchars($tourLabel) . '</strong>
        </div>
        <div class="info-row">
            <span class="info-label">Name:</span> ' . htmlspecialchars($data['name']) . '
        </div>
        <div class="info-row">
            <span class="info-label">Email:</span> ' . htmlspecialchars($data['email']) . '
        </div>
        <div class="info-row">
            <span class="info-label">Phone:</span> ' . htmlspecialchars($data['phone'] ?? 'Not provided') . '
        </div>
        <div class="info-row">
            <span class="info-label">Number of Travelers:</span> ' . htmlspecialchars($data['travelers'] ?? 'Not specified') . '
        </div>
        <div class="info-row">
            <span class="info-label">Special Requirements:</span><br>
            ' . nl2br(htmlspecialchars($data['message'] ?? 'No special requirements')) . '
        </div>
        <div class="info-row">
            <span class="info-label">Submitted:</span> ' . date('Y-m-d H:i:s') . '
        </div>
    ';
    
    $body = formatEmailBody($content, 'Booking Request - ' . htmlspecialchars($tourLabel));
    
    // Send admin email
    $adminResult = sendEmail($to, $subject, $body, $data['email'], $data['name']);
    
    // Send client confirmation email
    $clientSubject = 'Booking Request Received - ' . $tourLabel;
    $clientContent = '
        <h2>Thank you for your booking request!</h2>
        <p>Dear ' . htmlspecialchars($data['name']) . ',</p>
        <p>Thank you for your interest in our <strong>' . htmlspecialchars($tourLabel) . '</strong> tour. We have received your booking request and will process it shortly.</p>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">Your Booking Details</h3>
        <div class="info-row">
            <span class="info-label">Tour:</span> <strong>' . htmlspecialchars($tourLabel) . '</strong>
        </div>
        <div class="info-row">
            <span class="info-label">Number of Travelers:</span> ' . htmlspecialchars($data['travelers'] ?? 'Not specified') . '
        </div>
        <div class="info-row">
            <span class="info-label">Special Requirements:</span><br>
            ' . nl2br(htmlspecialchars($data['message'] ?? 'No special requirements')) . '
        </div>
        <div class="info-row">
            <span class="info-label">Submitted:</span> ' . date('Y-m-d H:i:s') . '
        </div>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">What happens next?</h3>
        <ul>
            <li>Our team will review your booking request</li>
            <li>We will check availability for your selected tour</li>
            <li>We will send you detailed itinerary and pricing information</li>
            <li>We will guide you through the booking process</li>
            <li>We will assist with travel arrangements and documentation</li>
        </ul>
        
        <p style="margin-top: 20px;">If you have any questions about your booking, please call us at +31629017471 or reply to this email.</p>
        
        <p>We look forward to welcoming you on this spiritual journey!<br>
        <strong>The Tapasya Reizen Team</strong></p>
    ';
    
    $clientBody = formatEmailBody($clientContent, 'Booking Request Confirmation');
    $clientResult = sendEmail($data['email'], $clientSubject, $clientBody);
    
    if ($adminResult['success'] && $clientResult['success']) {
        // Log submission
        logFormSubmission('booking', $data);
        return ['success' => true, 'message' => 'Booking request submitted successfully. Check your email for confirmation.'];
    } else {
        return ['success' => false, 'message' => 'Form submitted but email delivery failed. Please try again or contact us directly.'];
    }
}

/**
 * Process Plan My Journey Form
 */
function processPlanJourneyForm($data) {
    $required = ['name', 'email', 'phone', 'travelers'];
    
    // Validate required fields
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: {$field}"];
        }
    }
    
    // Validate email
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        return ['success' => false, 'message' => 'Invalid email address'];
    }
    
    // Get email configuration
    $config = getEmailConfig();
    $to = $config['to_email'] ?? 'info@tapasyareizen.nl';
    $subject = '🗺️ New Journey Plan Request - Personalized Consultation';
    
    // Prepare admin email content
    $adminContent = '
        <h2>New Journey Plan Request</h2>
        <p><strong>A customer has completed the Journey Planner and requested a personalized consultation!</strong></p>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">Contact Information</h3>
        <div class="info-row">
            <span class="info-label">Name:</span> ' . htmlspecialchars($data['name']) . '
        </div>
        <div class="info-row">
            <span class="info-label">Email:</span> ' . htmlspecialchars($data['email']) . '
        </div>
        <div class="info-row">
            <span class="info-label">Phone:</span> ' . htmlspecialchars($data['phone']) . '
        </div>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">Journey Preferences</h3>
        <div class="info-row">
            <span class="info-label">Journey Type:</span> ' . htmlspecialchars($data['journey_type'] ?? 'Not specified') . '
        </div>
        <div class="info-row">
            <span class="info-label">Experience Level:</span> ' . htmlspecialchars($data['experience_level'] ?? 'Not specified') . '
        </div>
        <div class="info-row">
            <span class="info-label">Interests:</span> ' . htmlspecialchars($data['interests'] ?? 'Not specified') . '
        </div>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">Travel Details</h3>
        <div class="info-row">
            <span class="info-label">Number of Travelers:</span> ' . htmlspecialchars($data['travelers']) . '
        </div>
        <div class="info-row">
            <span class="info-label">Duration:</span> ' . htmlspecialchars($data['duration'] ?? 'Not specified') . '
        </div>
        <div class="info-row">
            <span class="info-label">Travel Dates:</span> ' . htmlspecialchars($data['travel_dates'] ?? 'Flexible') . '
        </div>
        <div class="info-row">
            <span class="info-label">Date Flexibility:</span> ' . htmlspecialchars($data['flexibility'] ?? 'Not specified') . '
        </div>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">Preferences</h3>
        <div class="info-row">
            <span class="info-label">Accommodation Style:</span> ' . htmlspecialchars($data['accommodation_style'] ?? 'Not specified') . '
        </div>
        <div class="info-row">
            <span class="info-label">Travel Pace:</span> ' . htmlspecialchars($data['pace'] ?? 'Not specified') . '
        </div>
        <div class="info-row">
            <span class="info-label">Group Size Preference:</span> ' . htmlspecialchars($data['group_size'] ?? 'Not specified') . '
        </div>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">Additional Information</h3>
        <div class="info-row">
            <span class="info-label">Special Requirements:</span><br>
            ' . nl2br(htmlspecialchars($data['special_requirements'] ?? 'None')) . '
        </div>
        <div class="info-row">
            <span class="info-label">Newsletter Subscription:</span> ' . (isset($data['newsletter']) && $data['newsletter'] ? 'Yes' : 'No') . '
        </div>
        <div class="info-row">
            <span class="info-label">Submitted:</span> ' . date('Y-m-d H:i:s') . '
        </div>
    ';
    
    $adminBody = formatEmailBody($adminContent, 'Journey Plan Request');
    
    // Send admin email
    $adminResult = sendEmail($to, $subject, $adminBody, $data['email'], $data['name']);
    
    // Send client confirmation email
    $clientSubject = 'Your Personalized Journey Plan is Being Created! ✨';
    $clientContent = '
        <h2>Thank you for planning your journey with us!</h2>
        <p>Dear ' . htmlspecialchars($data['name']) . ',</p>
        <p>Thank you for completing our Journey Planner! We are thrilled to help you design the perfect spiritual adventure tailored to your preferences.</p>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">Your Journey Preferences</h3>
        <div class="info-row">
            <span class="info-label">Journey Type:</span> ' . htmlspecialchars($data['journey_type'] ?? 'Not specified') . '
        </div>
        <div class="info-row">
            <span class="info-label">Number of Travelers:</span> ' . htmlspecialchars($data['travelers']) . ' ' . ($data['travelers'] == 1 ? 'person' : 'people') . '
        </div>
        <div class="info-row">
            <span class="info-label">Duration:</span> ' . htmlspecialchars($data['duration'] ?? 'To be determined') . '
        </div>
        <div class="info-row">
            <span class="info-label">Travel Dates:</span> ' . htmlspecialchars($data['travel_dates'] ?? 'Flexible') . '
        </div>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">What Happens Next?</h3>
        <ul>
            <li><strong>Within 24 hours:</strong> Our expert travel planners will review your preferences</li>
            <li><strong>Custom Itinerary:</strong> We will create a personalized journey plan just for you</li>
            <li><strong>Free Consultation:</strong> We will schedule a call to discuss and refine your journey</li>
            <li><strong>Detailed Proposal:</strong> You will receive a complete itinerary with all experiences included</li>
            <li><strong>Flexible Planning:</strong> We will work with you to perfect every detail</li>
        </ul>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">Why You\'ll Love Your Journey</h3>
        <p>Based on your preferences, we will curate:</p>
        <ul>
            <li>Hand-picked spiritual and cultural experiences</li>
            <li>Authentic local interactions and ceremonies</li>
            <li>Accommodations that match your style</li>
            <li>A travel pace that suits your preferences</li>
            <li>Expert guides and spiritual mentors</li>
        </ul>
        
        <p style="margin-top: 20px;">If you have any questions while we prepare your journey plan, please don\'t hesitate to contact us at <strong>info@tapasyareizen.nl</strong> or call <strong>+31629017471</strong>.</p>
        
        <p>We look forward to creating an unforgettable spiritual journey for you!<br>
        <strong>With warm regards,<br>
        The Tapasya Reizen Team</strong></p>
    ';
    
    $clientBody = formatEmailBody($clientContent, 'Your Journey Plan is Being Created');
    $clientResult = sendEmail($data['email'], $clientSubject, $clientBody);
    
    if ($adminResult['success'] && $clientResult['success']) {
        // Log submission
        logFormSubmission('plan_journey', $data);
        return ['success' => true, 'message' => 'Journey plan submitted successfully! Check your email for confirmation.'];
    } else {
        return ['success' => false, 'message' => 'Form submitted but email delivery failed. Please try again or contact us directly.'];
    }
}

/**
 * Process Chatbot Inquiry
 */
function processChatbotInquiry($data) {
    $required = ['name', 'email', 'phone', 'tour_interest'];
    
    // Validate required fields
    foreach ($required as $field) {
        if (empty($data[$field])) {
            return ['success' => false, 'message' => "Missing required field: {$field}"];
        }
    }
    
    // Validate email
    if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
        return ['success' => false, 'message' => 'Invalid email address'];
    }
    
    // Get email configuration
    $config = getEmailConfig();
    $to = $config['to_email'] ?? 'info@tapasyareizen.nl';
    $subject = '🤖 New Chatbot Inquiry - ' . $data['tour_interest'];
    
    // Prepare admin email content
    $adminContent = '
        <h2>New Chatbot Inquiry</h2>
        <p><strong>A visitor has submitted an inquiry through the chatbot!</strong></p>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">Contact Information</h3>
        <div class="info-row">
            <span class="info-label">Name:</span> ' . htmlspecialchars($data['name']) . '
        </div>
        <div class="info-row">
            <span class="info-label">Email:</span> ' . htmlspecialchars($data['email']) . '
        </div>
        <div class="info-row">
            <span class="info-label">Phone:</span> ' . htmlspecialchars($data['phone']) . '
        </div>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">Inquiry Details</h3>
        <div class="info-row">
            <span class="info-label">Tour Interest:</span> ' . htmlspecialchars($data['tour_interest']) . '
        </div>
        <div class="info-row">
            <span class="info-label">Message:</span><br>
            ' . nl2br(htmlspecialchars($data['message'] ?? 'No additional message')) . '
        </div>
        <div class="info-row">
            <span class="info-label">Source:</span> ' . htmlspecialchars($data['source'] ?? 'Chatbot') . '
        </div>
        <div class="info-row">
            <span class="info-label">Submitted:</span> ' . date('Y-m-d H:i:s') . '
        </div>
    ';
    
    $adminBody = formatEmailBody($adminContent, 'Chatbot Inquiry');
    
    // Send admin email
    $adminResult = sendEmail($to, $subject, $adminBody, $data['email'], $data['name']);
    
    // Send client confirmation email
    $clientSubject = 'Thank you for your inquiry via Chatbot!';
    $clientContent = '
        <h2>Thank you for your inquiry!</h2>
        <p>Dear ' . htmlspecialchars($data['name']) . ',</p>
        <p>Thank you for reaching out to Tapasya Reizen through our chatbot. We have received your inquiry and will get back to you within 24 hours.</p>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">Your Inquiry Details</h3>
        <div class="info-row">
            <span class="info-label">Tour Interest:</span> ' . htmlspecialchars($data['tour_interest']) . '
        </div>
        <div class="info-row">
            <span class="info-label">Message:</span><br>
            ' . nl2br(htmlspecialchars($data['message'] ?? 'No additional message')) . '
        </div>
        <div class="info-row">
            <span class="info-label">Submitted:</span> ' . date('Y-m-d H:i:s') . '
        </div>
        
        <h3 style="color: #8bab4c; margin-top: 20px;">What happens next?</h3>
        <ul>
            <li>Our spiritual journey experts will review your inquiry</li>
            <li>We will contact you within 24 hours</li>
            <li>We will provide detailed information about your interested tour</li>
            <li>We will help you plan your perfect spiritual experience</li>
        </ul>
        
        <p style="margin-top: 20px;">If you have any urgent questions, please call us at +31629017471.</p>
        
        <p>We look forward to helping you on your spiritual journey!<br>
        <strong>The Tapasya Reizen Team</strong></p>
    ';
    
    $clientBody = formatEmailBody($clientContent, 'Thank you for your inquiry');
    $clientResult = sendEmail($data['email'], $clientSubject, $clientBody);
    
    if ($adminResult['success'] && $clientResult['success']) {
        // Log submission
        logFormSubmission('chatbot_inquiry', $data);
        return ['success' => true, 'message' => 'Chatbot inquiry submitted successfully. Check your email for confirmation.'];
    } else {
        return ['success' => false, 'message' => 'Inquiry submitted but email delivery failed. Please try again or contact us directly.'];
    }
}

/**
 * Log form submission
 */
function logFormSubmission($formType, $data) {
    $logFile = 'form_submissions.log';
    $logEntry = [
        'timestamp' => date('Y-m-d H:i:s'),
        'form_type' => $formType,
        'data' => $data,
        'ip' => $_SERVER['REMOTE_ADDR'] ?? 'unknown',
        'user_agent' => $_SERVER['HTTP_USER_AGENT'] ?? 'unknown'
    ];
    
    $logLine = json_encode($logEntry) . "\n";
    file_put_contents($logFile, $logLine, FILE_APPEND | LOCK_EX);
}
?>

