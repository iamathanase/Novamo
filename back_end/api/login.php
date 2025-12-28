<?php
/**
 * User Login API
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
$email = isset($_POST['email']) ? sanitize($_POST['email']) : '';
$password = isset($_POST['password']) ? $_POST['password'] : '';

// Validation
if (empty($email) || empty($password)) {
    jsonResponse(false, 'Email and password are required');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonResponse(false, 'Invalid email address');
}

try {
    $db = getDB();
    
    // Get user by email
    $stmt = $db->prepare("SELECT id, name, email, password, account_type, is_active FROM users WHERE email = ?");
    $stmt->execute([$email]);
    $user = $stmt->fetch();
    
    if (!$user) {
        jsonResponse(false, 'Invalid email or password');
    }
    
    // Verify password
    if (!password_verify($password, $user['password'])) {
        jsonResponse(false, 'Invalid email or password');
    }
    
    // Check if account is active
    if (!$user['is_active']) {
        jsonResponse(false, 'Your account has been deactivated. Please contact support.');
    }
    
    // Update last login
    $stmt = $db->prepare("UPDATE users SET last_login = NOW() WHERE id = ?");
    $stmt->execute([$user['id']]);
    
    // Set session
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['user_name'] = $user['name'];
    $_SESSION['user_email'] = $user['email'];
    $_SESSION['account_type'] = $user['account_type'];
    
    jsonResponse(true, 'Login successful', [
        'user_id' => $user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
        'account_type' => $user['account_type']
    ]);
    
} catch (PDOException $e) {
    jsonResponse(false, 'Login failed. Please try again.');
}
?>
