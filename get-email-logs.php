<?php
/**
 * Get Email Logs
 * Simple script to return email logs
 */

// Set JSON header
header('Content-Type: application/json');

try {
    $logFile = __DIR__ . '/email-logs.json';
    $logs = [];
    
    if (file_exists($logFile)) {
        $logs = json_decode(file_get_contents($logFile), true) ?: [];
    }
    
    // Sort by date (newest first)
    usort($logs, function($a, $b) {
        return strtotime($b['date']) - strtotime($a['date']);
    });
    
    // Limit to last 50 logs
    $logs = array_slice($logs, 0, 50);
    
    echo json_encode([
        'success' => true,
        'data' => $logs
    ]);
    
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'error' => 'Failed to load email logs: ' . $e->getMessage()
    ]);
}
?>
