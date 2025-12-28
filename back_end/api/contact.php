<?php
/**
 * Contact Form API
 * AfriEarn - Africa's #1 Affiliate Marketing Platform
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST');
header('Access-Control-Allow-Headers: Content-Type');

require_once __DIR__ . '/../config/config.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    jsonResponse(false, 'Invalid request method');
}

// Get form data
$name = isset($_POST['name']) ? sanitize($_POST['name']) : '';
$email = isset($_POST['email']) ? sanitize($_POST['email']) : '';
$subject = isset($_POST['subject']) ? sanitize($_POST['subject']) : '';
$message = isset($_POST['message']) ? sanitize($_POST['message']) : '';

// Validation
if (empty($name) || empty($email) || empty($subject) || empty($message)) {
    jsonResponse(false, 'All fields are required');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonResponse(false, 'Invalid email address');
}

if (strlen($message) < 10) {
    jsonResponse(false, 'Message must be at least 10 characters long');
}

try {
    $db = getDB();
    
    // Insert contact message
    $stmt = $db->prepare("
        INSERT INTO contact_messages (name, email, subject, message, created_at) 
        VALUES (?, ?, ?, ?, NOW())
    ");
    $stmt->execute([$name, $email, $subject, $message]);
    
    // TODO: Send email notification to admin
    
    jsonResponse(true, 'Message sent successfully. We\'ll get back to you within 24 hours.');
    
} catch (PDOException $e) {
    jsonResponse(false, 'Failed to send message. Please try again.');
}
?>
