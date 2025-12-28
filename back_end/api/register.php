<?php
/**
 * User Registration API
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
$password = isset($_POST['password']) ? $_POST['password'] : '';
$confirmPassword = isset($_POST['confirm_password']) ? $_POST['confirm_password'] : '';
$accountType = isset($_POST['account_type']) ? sanitize($_POST['account_type']) : 'affiliate';

// Validation
if (empty($name) || empty($email) || empty($password)) {
    jsonResponse(false, 'All fields are required');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    jsonResponse(false, 'Invalid email address');
}

if (strlen($password) < 8) {
    jsonResponse(false, 'Password must be at least 8 characters long');
}

if ($password !== $confirmPassword) {
    jsonResponse(false, 'Passwords do not match');
}

if (!in_array($accountType, ['affiliate', 'business'])) {
    $accountType = 'affiliate';
}

try {
    $db = getDB();
    
    // Check if email already exists
    $stmt = $db->prepare("SELECT id FROM users WHERE email = ?");
    $stmt->execute([$email]);
    
    if ($stmt->fetch()) {
        jsonResponse(false, 'Email address is already registered');
    }
    
    // Hash password
    $hashedPassword = password_hash($password, PASSWORD_BCRYPT, ['cost' => HASH_COST]);
    
    // Generate verification token
    $verificationToken = generateToken();
    
    // Insert user
    $stmt = $db->prepare("
        INSERT INTO users (name, email, password, account_type, verification_token, created_at) 
        VALUES (?, ?, ?, ?, ?, NOW())
    ");
    $stmt->execute([$name, $email, $hashedPassword, $accountType, $verificationToken]);
    
    $userId = $db->lastInsertId();
    
    // Set session
    $_SESSION['user_id'] = $userId;
    $_SESSION['user_name'] = $name;
    $_SESSION['user_email'] = $email;
    $_SESSION['account_type'] = $accountType;
    
    // TODO: Send verification email
    
    jsonResponse(true, 'Account created successfully', [
        'user_id' => $userId,
        'name' => $name,
        'email' => $email,
        'account_type' => $accountType
    ]);
    
} catch (PDOException $e) {
    jsonResponse(false, 'Registration failed. Please try again.');
}
?>
