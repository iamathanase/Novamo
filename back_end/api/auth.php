<?php
/**
 * Authentication API
 * Novamo - Handles login, register, JWT, 2FA, OAuth
 */

require_once __DIR__ . '/../config/config.php';
setCorsHeaders();

// Handle preflight requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Get action from request
$action = $_GET['action'] ?? $_POST['action'] ?? '';

// Get JSON input for POST requests
$jsonInput = json_decode(file_get_contents('php://input'), true) ?? [];
if (!empty($jsonInput['action'])) {
    $action = $jsonInput['action'];
}

switch ($action) {
    case 'login':
        handleLogin($jsonInput);
        break;
    case 'register':
        handleRegister($jsonInput);
        break;
    case 'logout':
        handleLogout();
        break;
    case 'refresh':
        handleRefreshToken();
        break;
    case 'verify-email':
        handleVerifyEmail($jsonInput);
        break;
    case 'forgot-password':
        handleForgotPassword($jsonInput);
        break;
    case 'reset-password':
        handleResetPassword($jsonInput);
        break;
    case 'verify-2fa':
        handleVerify2FA($jsonInput);
        break;
    case 'setup-2fa':
        handleSetup2FA();
        break;
    case 'enable-2fa':
        handleEnable2FA($jsonInput);
        break;
    case 'disable-2fa':
        handleDisable2FA($jsonInput);
        break;
    case 'oauth-google':
        handleGoogleOAuth($jsonInput);
        break;
    case 'oauth-facebook':
        handleFacebookOAuth($jsonInput);
        break;
    case 'check-session':
        handleCheckSession();
        break;
    case 'change-password':
        handleChangePassword($jsonInput);
        break;
    default:
        jsonResponse(false, 'Invalid action', null, 400);
}

/**
 * Handle user login
 */
function handleLogin($input) {
    // Rate limiting
    checkRateLimit(getClientIP() . '_login');
    
    $email = sanitize($input['email'] ?? $_POST['email'] ?? '');
    $password = $input['password'] ?? $_POST['password'] ?? '';
    $remember = $input['remember'] ?? $_POST['remember'] ?? false;
    
    if (empty($email) || empty($password)) {
        jsonResponse(false, 'Email and password are required', null, 400);
    }
    
    if (!validateEmail($email)) {
        jsonResponse(false, 'Invalid email address', null, 400);
    }
    
    try {
        $db = getDB();
        
        // Get user by email
        $stmt = $db->prepare("
            SELECT id, name, email, password, account_type, role, is_active, 
                   two_factor_enabled, two_factor_secret, email_verified_at,
                   profile_image, phone
            FROM users 
            WHERE email = ?
        ");
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$user) {
            logActivity(null, 'login_failed', ['email' => $email, 'reason' => 'user_not_found']);
            jsonResponse(false, 'Invalid email or password', null, 401);
        }
        
        // Verify password
        if (!password_verify($password, $user['password'])) {
            logActivity($user['id'], 'login_failed', ['reason' => 'invalid_password']);
            jsonResponse(false, 'Invalid email or password', null, 401);
        }
        
        // Check if account is active
        if (!$user['is_active']) {
            jsonResponse(false, 'Your account has been deactivated. Please contact support.', null, 403);
        }
        
        // Check if 2FA is enabled
        if ($user['two_factor_enabled']) {
            // Generate temporary token for 2FA verification
            $tempToken = generateToken(16);
            $_SESSION['2fa_user_id'] = $user['id'];
            $_SESSION['2fa_temp_token'] = $tempToken;
            $_SESSION['2fa_expires'] = time() + 300; // 5 minutes
            
            jsonResponse(true, '2FA verification required', [
                'requires_2fa' => true,
                'temp_token' => $tempToken
            ]);
        }
        
        // Complete login
        completeLogin($user, $remember);
        
    } catch (PDOException $e) {
        error_log('Login error: ' . $e->getMessage());
        jsonResponse(false, 'Login failed. Please try again.', null, 500);
    }
}

/**
 * Complete the login process
 */
function completeLogin($user, $remember = false) {
    $db = getDB();
    
    // Update last login
    $stmt = $db->prepare("UPDATE users SET last_login = NOW() WHERE id = ?");
    $stmt->execute([$user['id']]);
    
    // Set session
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['user_name'] = $user['name'];
    $_SESSION['user_email'] = $user['email'];
    $_SESSION['account_type'] = $user['account_type'];
    $_SESSION['role'] = $user['role'] ?? 'user';
    
    // Generate JWT token
    $token = generateJWT([
        'user_id' => $user['id'],
        'email' => $user['email'],
        'role' => $user['role'] ?? 'user'
    ]);
    
    // Generate refresh token if remember me
    $refreshToken = null;
    if ($remember) {
        $refreshToken = generateToken(32);
        $expiresAt = date('Y-m-d H:i:s', strtotime('+30 days'));
        
        $stmt = $db->prepare("
            INSERT INTO refresh_tokens (user_id, token, expires_at, created_at) 
            VALUES (?, ?, ?, NOW())
        ");
        $stmt->execute([$user['id'], hash('sha256', $refreshToken), $expiresAt]);
    }
    
    // Log activity
    logActivity($user['id'], 'login_success', ['ip' => getClientIP()]);
    
    // Prepare user data (exclude sensitive fields)
    $userData = [
        'id' => $user['id'],
        'name' => $user['name'],
        'email' => $user['email'],
        'account_type' => $user['account_type'],
        'role' => $user['role'] ?? 'user',
        'profile_image' => $user['profile_image'],
        'phone' => $user['phone'],
        'email_verified' => !empty($user['email_verified_at']),
        'two_factor_enabled' => (bool)$user['two_factor_enabled']
    ];
    
    $responseData = [
        'user' => $userData,
        'token' => $token,
        'expires_in' => JWT_EXPIRY
    ];
    
    if ($refreshToken) {
        $responseData['refresh_token'] = $refreshToken;
    }
    
    jsonResponse(true, 'Login successful', $responseData);
}

/**
 * Handle user registration
 */
function handleRegister($input) {
    // Rate limiting
    checkRateLimit(getClientIP() . '_register');
    
    $name = sanitize($input['name'] ?? $_POST['name'] ?? '');
    $email = sanitize($input['email'] ?? $_POST['email'] ?? '');
    $password = $input['password'] ?? $_POST['password'] ?? '';
    $confirmPassword = $input['confirm_password'] ?? $_POST['confirm_password'] ?? $password;
    $accountType = sanitize($input['account_type'] ?? $_POST['account_type'] ?? 'affiliate');
    $phone = sanitize($input['phone'] ?? $_POST['phone'] ?? '');
    $referralCode = sanitize($input['referral_code'] ?? $_POST['referral_code'] ?? '');
    
    // Validation
    if (empty($name) || empty($email) || empty($password)) {
        jsonResponse(false, 'Name, email, and password are required', null, 400);
    }
    
    if (strlen($name) < 2 || strlen($name) > 100) {
        jsonResponse(false, 'Name must be between 2 and 100 characters', null, 400);
    }
    
    if (!validateEmail($email)) {
        jsonResponse(false, 'Invalid email address', null, 400);
    }
    
    if (!validatePassword($password)) {
        jsonResponse(false, 'Password must be at least 8 characters with uppercase, lowercase, and number', null, 400);
    }
    
    if ($password !== $confirmPassword) {
        jsonResponse(false, 'Passwords do not match', null, 400);
    }
    
    if (!empty($phone) && !validatePhone($phone)) {
        jsonResponse(false, 'Invalid phone number format', null, 400);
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
            jsonResponse(false, 'Email address is already registered', null, 409);
        }
        
        // Hash password
        $hashedPassword = password_hash($password, PASSWORD_BCRYPT, ['cost' => HASH_COST]);
        
        // Generate verification token
        $verificationToken = generateToken();
        
        // Generate unique referral code for new user
        $userReferralCode = strtoupper(substr(md5($email . time()), 0, 8));
        
        // Find referrer if referral code provided
        $referredBy = null;
        if (!empty($referralCode)) {
            $stmt = $db->prepare("SELECT id FROM users WHERE referral_code = ?");
            $stmt->execute([$referralCode]);
            $referrer = $stmt->fetch();
            if ($referrer) {
                $referredBy = $referrer['id'];
            }
        }
        
        // Insert user
        $stmt = $db->prepare("
            INSERT INTO users (name, email, password, phone, account_type, role, 
                             verification_token, referral_code, referred_by, created_at) 
            VALUES (?, ?, ?, ?, ?, 'user', ?, ?, ?, NOW())
        ");
        $stmt->execute([
            $name, $email, $hashedPassword, $phone, $accountType, 
            $verificationToken, $userReferralCode, $referredBy
        ]);
        
        $userId = $db->lastInsertId();
        
        // Create wallet for user
        $stmt = $db->prepare("INSERT INTO wallets (user_id, balance, created_at) VALUES (?, 0, NOW())");
        $stmt->execute([$userId]);
        
        // Log activity
        logActivity($userId, 'registration', ['account_type' => $accountType]);
        
        // TODO: Send verification email
        // sendVerificationEmail($email, $name, $verificationToken);
        
        // Auto-login after registration
        $user = [
            'id' => $userId,
            'name' => $name,
            'email' => $email,
            'account_type' => $accountType,
            'role' => 'user',
            'profile_image' => null,
            'phone' => $phone,
            'email_verified_at' => null,
            'two_factor_enabled' => false
        ];
        
        completeLogin($user, false);
        
    } catch (PDOException $e) {
        error_log('Registration error: ' . $e->getMessage());
        jsonResponse(false, 'Registration failed. Please try again.', null, 500);
    }
}

/**
 * Handle logout
 */
function handleLogout() {
    $userId = $_SESSION['user_id'] ?? null;
    
    // Clear session
    $_SESSION = [];
    
    if (ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000,
            $params["path"], $params["domain"],
            $params["secure"], $params["httponly"]
        );
    }
    
    session_destroy();
    
    // Invalidate refresh tokens
    if ($userId) {
        try {
            $db = getDB();
            $stmt = $db->prepare("DELETE FROM refresh_tokens WHERE user_id = ?");
            $stmt->execute([$userId]);
            
            logActivity($userId, 'logout', []);
        } catch (Exception $e) {
            // Silent fail
        }
    }
    
    jsonResponse(true, 'Logged out successfully');
}

/**
 * Handle token refresh
 */
function handleRefreshToken() {
    $headers = getallheaders();
    $refreshToken = $headers['X-Refresh-Token'] ?? $_POST['refresh_token'] ?? '';
    
    if (empty($refreshToken)) {
        jsonResponse(false, 'Refresh token required', null, 400);
    }
    
    try {
        $db = getDB();
        $hashedToken = hash('sha256', $refreshToken);
        
        $stmt = $db->prepare("
            SELECT rt.user_id, rt.expires_at, u.name, u.email, u.role, u.is_active
            FROM refresh_tokens rt
            JOIN users u ON rt.user_id = u.id
            WHERE rt.token = ? AND rt.expires_at > NOW()
        ");
        $stmt->execute([$hashedToken]);
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$result) {
            jsonResponse(false, 'Invalid or expired refresh token', null, 401);
        }
        
        if (!$result['is_active']) {
            jsonResponse(false, 'Account is deactivated', null, 403);
        }
        
        // Generate new JWT
        $token = generateJWT([
            'user_id' => $result['user_id'],
            'email' => $result['email'],
            'role' => $result['role']
        ]);
        
        jsonResponse(true, 'Token refreshed', [
            'token' => $token,
            'expires_in' => JWT_EXPIRY
        ]);
        
    } catch (PDOException $e) {
        error_log('Token refresh error: ' . $e->getMessage());
        jsonResponse(false, 'Failed to refresh token', null, 500);
    }
}

/**
 * Handle email verification
 */
function handleVerifyEmail($input) {
    $token = sanitize($input['token'] ?? $_GET['token'] ?? '');
    
    if (empty($token)) {
        jsonResponse(false, 'Verification token required', null, 400);
    }
    
    try {
        $db = getDB();
        
        $stmt = $db->prepare("
            SELECT id, email FROM users 
            WHERE verification_token = ? AND email_verified_at IS NULL
        ");
        $stmt->execute([$token]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$user) {
            jsonResponse(false, 'Invalid or expired verification token', null, 400);
        }
        
        // Mark email as verified
        $stmt = $db->prepare("
            UPDATE users 
            SET email_verified_at = NOW(), verification_token = NULL 
            WHERE id = ?
        ");
        $stmt->execute([$user['id']]);
        
        logActivity($user['id'], 'email_verified', []);
        
        jsonResponse(true, 'Email verified successfully');
        
    } catch (PDOException $e) {
        error_log('Email verification error: ' . $e->getMessage());
        jsonResponse(false, 'Verification failed', null, 500);
    }
}

/**
 * Handle forgot password
 */
function handleForgotPassword($input) {
    checkRateLimit(getClientIP() . '_forgot_password');
    
    $email = sanitize($input['email'] ?? $_POST['email'] ?? '');
    
    if (empty($email) || !validateEmail($email)) {
        jsonResponse(false, 'Valid email address required', null, 400);
    }
    
    try {
        $db = getDB();
        
        $stmt = $db->prepare("SELECT id, name FROM users WHERE email = ?");
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        // Always return success to prevent email enumeration
        if (!$user) {
            jsonResponse(true, 'If the email exists, a reset link has been sent');
        }
        
        // Generate reset token
        $resetToken = generateToken();
        $expiresAt = date('Y-m-d H:i:s', strtotime('+1 hour'));
        
        $stmt = $db->prepare("
            UPDATE users 
            SET password_reset_token = ?, password_reset_expires = ? 
            WHERE id = ?
        ");
        $stmt->execute([$resetToken, $expiresAt, $user['id']]);
        
        // TODO: Send password reset email
        // sendPasswordResetEmail($email, $user['name'], $resetToken);
        
        logActivity($user['id'], 'password_reset_requested', []);
        
        jsonResponse(true, 'If the email exists, a reset link has been sent');
        
    } catch (PDOException $e) {
        error_log('Forgot password error: ' . $e->getMessage());
        jsonResponse(false, 'Failed to process request', null, 500);
    }
}

/**
 * Handle password reset
 */
function handleResetPassword($input) {
    $token = sanitize($input['token'] ?? $_POST['token'] ?? '');
    $password = $input['password'] ?? $_POST['password'] ?? '';
    $confirmPassword = $input['confirm_password'] ?? $_POST['confirm_password'] ?? '';
    
    if (empty($token) || empty($password)) {
        jsonResponse(false, 'Token and password required', null, 400);
    }
    
    if (!validatePassword($password)) {
        jsonResponse(false, 'Password must be at least 8 characters with uppercase, lowercase, and number', null, 400);
    }
    
    if ($password !== $confirmPassword) {
        jsonResponse(false, 'Passwords do not match', null, 400);
    }
    
    try {
        $db = getDB();
        
        $stmt = $db->prepare("
            SELECT id FROM users 
            WHERE password_reset_token = ? AND password_reset_expires > NOW()
        ");
        $stmt->execute([$token]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$user) {
            jsonResponse(false, 'Invalid or expired reset token', null, 400);
        }
        
        // Update password
        $hashedPassword = password_hash($password, PASSWORD_BCRYPT, ['cost' => HASH_COST]);
        
        $stmt = $db->prepare("
            UPDATE users 
            SET password = ?, password_reset_token = NULL, password_reset_expires = NULL 
            WHERE id = ?
        ");
        $stmt->execute([$hashedPassword, $user['id']]);
        
        // Invalidate all refresh tokens
        $stmt = $db->prepare("DELETE FROM refresh_tokens WHERE user_id = ?");
        $stmt->execute([$user['id']]);
        
        logActivity($user['id'], 'password_reset_completed', []);
        
        jsonResponse(true, 'Password reset successfully');
        
    } catch (PDOException $e) {
        error_log('Password reset error: ' . $e->getMessage());
        jsonResponse(false, 'Failed to reset password', null, 500);
    }
}

/**
 * Handle 2FA verification
 */
function handleVerify2FA($input) {
    $tempToken = $input['temp_token'] ?? $_POST['temp_token'] ?? '';
    $code = $input['code'] ?? $_POST['code'] ?? '';
    
    if (empty($tempToken) || empty($code)) {
        jsonResponse(false, '2FA code required', null, 400);
    }
    
    // Verify temp token
    if (!isset($_SESSION['2fa_temp_token']) || 
        $_SESSION['2fa_temp_token'] !== $tempToken ||
        $_SESSION['2fa_expires'] < time()) {
        jsonResponse(false, 'Invalid or expired session', null, 401);
    }
    
    $userId = $_SESSION['2fa_user_id'];
    
    try {
        $db = getDB();
        
        $stmt = $db->prepare("
            SELECT id, name, email, account_type, role, profile_image, phone,
                   email_verified_at, two_factor_enabled, two_factor_secret
            FROM users WHERE id = ?
        ");
        $stmt->execute([$userId]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$user) {
            jsonResponse(false, 'User not found', null, 404);
        }
        
        // Verify TOTP code
        if (!verifyTOTP($user['two_factor_secret'], $code)) {
            logActivity($userId, '2fa_failed', []);
            jsonResponse(false, 'Invalid 2FA code', null, 401);
        }
        
        // Clear 2FA session data
        unset($_SESSION['2fa_user_id'], $_SESSION['2fa_temp_token'], $_SESSION['2fa_expires']);
        
        // Complete login
        completeLogin($user, false);
        
    } catch (PDOException $e) {
        error_log('2FA verification error: ' . $e->getMessage());
        jsonResponse(false, '2FA verification failed', null, 500);
    }
}

/**
 * Handle 2FA setup - generate secret and QR code
 */
function handleSetup2FA() {
    requireLogin();
    
    try {
        // Generate secret
        $secret = generateTOTPSecret();
        
        // Store temporarily in session
        $_SESSION['2fa_setup_secret'] = $secret;
        
        // Generate QR code URL
        $email = $_SESSION['user_email'];
        $qrUrl = "otpauth://totp/" . urlencode(TOTP_ISSUER . ":" . $email) . 
                 "?secret=" . $secret . 
                 "&issuer=" . urlencode(TOTP_ISSUER) .
                 "&digits=" . TOTP_DIGITS .
                 "&period=" . TOTP_PERIOD;
        
        jsonResponse(true, '2FA setup initiated', [
            'secret' => $secret,
            'qr_url' => $qrUrl,
            'manual_entry' => chunk_split($secret, 4, ' ')
        ]);
        
    } catch (Exception $e) {
        error_log('2FA setup error: ' . $e->getMessage());
        jsonResponse(false, 'Failed to setup 2FA', null, 500);
    }
}

/**
 * Enable 2FA after verification
 */
function handleEnable2FA($input) {
    requireLogin();
    
    $code = $input['code'] ?? $_POST['code'] ?? '';
    
    if (empty($code)) {
        jsonResponse(false, 'Verification code required', null, 400);
    }
    
    if (!isset($_SESSION['2fa_setup_secret'])) {
        jsonResponse(false, 'Please initiate 2FA setup first', null, 400);
    }
    
    $secret = $_SESSION['2fa_setup_secret'];
    
    // Verify the code
    if (!verifyTOTP($secret, $code)) {
        jsonResponse(false, 'Invalid verification code', null, 400);
    }
    
    try {
        $db = getDB();
        
        // Generate backup codes
        $backupCodes = [];
        for ($i = 0; $i < 10; $i++) {
            $backupCodes[] = strtoupper(bin2hex(random_bytes(4)));
        }
        
        $stmt = $db->prepare("
            UPDATE users 
            SET two_factor_enabled = 1, 
                two_factor_secret = ?,
                two_factor_backup_codes = ?
            WHERE id = ?
        ");
        $stmt->execute([
            $secret, 
            json_encode(array_map('password_hash', $backupCodes, array_fill(0, 10, PASSWORD_BCRYPT))),
            $_SESSION['user_id']
        ]);
        
        unset($_SESSION['2fa_setup_secret']);
        
        logActivity($_SESSION['user_id'], '2fa_enabled', []);
        
        jsonResponse(true, '2FA enabled successfully', [
            'backup_codes' => $backupCodes
        ]);
        
    } catch (PDOException $e) {
        error_log('Enable 2FA error: ' . $e->getMessage());
        jsonResponse(false, 'Failed to enable 2FA', null, 500);
    }
}

/**
 * Disable 2FA
 */
function handleDisable2FA($input) {
    requireLogin();
    
    $password = $input['password'] ?? $_POST['password'] ?? '';
    
    if (empty($password)) {
        jsonResponse(false, 'Password required to disable 2FA', null, 400);
    }
    
    try {
        $db = getDB();
        
        // Verify password
        $stmt = $db->prepare("SELECT password FROM users WHERE id = ?");
        $stmt->execute([$_SESSION['user_id']]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!password_verify($password, $user['password'])) {
            jsonResponse(false, 'Invalid password', null, 401);
        }
        
        // Disable 2FA
        $stmt = $db->prepare("
            UPDATE users 
            SET two_factor_enabled = 0, 
                two_factor_secret = NULL,
                two_factor_backup_codes = NULL
            WHERE id = ?
        ");
        $stmt->execute([$_SESSION['user_id']]);
        
        logActivity($_SESSION['user_id'], '2fa_disabled', []);
        
        jsonResponse(true, '2FA disabled successfully');
        
    } catch (PDOException $e) {
        error_log('Disable 2FA error: ' . $e->getMessage());
        jsonResponse(false, 'Failed to disable 2FA', null, 500);
    }
}

/**
 * Handle Google OAuth
 */
function handleGoogleOAuth($input) {
    $idToken = $input['id_token'] ?? $_POST['id_token'] ?? '';
    
    if (empty($idToken)) {
        jsonResponse(false, 'Google ID token required', null, 400);
    }
    
    try {
        // Verify Google token (simplified - in production use Google API client)
        $payload = verifyGoogleToken($idToken);
        
        if (!$payload) {
            jsonResponse(false, 'Invalid Google token', null, 401);
        }
        
        $email = $payload['email'];
        $name = $payload['name'] ?? $payload['email'];
        $googleId = $payload['sub'];
        $profileImage = $payload['picture'] ?? null;
        
        $db = getDB();
        
        // Check if user exists
        $stmt = $db->prepare("SELECT * FROM users WHERE email = ? OR google_id = ?");
        $stmt->execute([$email, $googleId]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user) {
            // Update Google ID if not set
            if (empty($user['google_id'])) {
                $stmt = $db->prepare("UPDATE users SET google_id = ? WHERE id = ?");
                $stmt->execute([$googleId, $user['id']]);
            }
            
            // Login existing user
            completeLogin($user, false);
        } else {
            // Create new user
            $stmt = $db->prepare("
                INSERT INTO users (name, email, google_id, profile_image, account_type, role, 
                                 email_verified_at, referral_code, created_at) 
                VALUES (?, ?, ?, ?, 'affiliate', 'user', NOW(), ?, NOW())
            ");
            $referralCode = strtoupper(substr(md5($email . time()), 0, 8));
            $stmt->execute([$name, $email, $googleId, $profileImage, $referralCode]);
            
            $userId = $db->lastInsertId();
            
            // Create wallet
            $stmt = $db->prepare("INSERT INTO wallets (user_id, balance, created_at) VALUES (?, 0, NOW())");
            $stmt->execute([$userId]);
            
            logActivity($userId, 'registration_google', []);
            
            $newUser = [
                'id' => $userId,
                'name' => $name,
                'email' => $email,
                'account_type' => 'affiliate',
                'role' => 'user',
                'profile_image' => $profileImage,
                'phone' => null,
                'email_verified_at' => date('Y-m-d H:i:s'),
                'two_factor_enabled' => false
            ];
            
            completeLogin($newUser, false);
        }
        
    } catch (Exception $e) {
        error_log('Google OAuth error: ' . $e->getMessage());
        jsonResponse(false, 'Google authentication failed', null, 500);
    }
}

/**
 * Handle Facebook OAuth
 */
function handleFacebookOAuth($input) {
    $accessToken = $input['access_token'] ?? $_POST['access_token'] ?? '';
    
    if (empty($accessToken)) {
        jsonResponse(false, 'Facebook access token required', null, 400);
    }
    
    try {
        // Verify Facebook token and get user info
        $fbUser = verifyFacebookToken($accessToken);
        
        if (!$fbUser) {
            jsonResponse(false, 'Invalid Facebook token', null, 401);
        }
        
        $email = $fbUser['email'] ?? null;
        $name = $fbUser['name'];
        $facebookId = $fbUser['id'];
        $profileImage = $fbUser['picture']['data']['url'] ?? null;
        
        if (!$email) {
            jsonResponse(false, 'Email permission required', null, 400);
        }
        
        $db = getDB();
        
        // Check if user exists
        $stmt = $db->prepare("SELECT * FROM users WHERE email = ? OR facebook_id = ?");
        $stmt->execute([$email, $facebookId]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if ($user) {
            // Update Facebook ID if not set
            if (empty($user['facebook_id'])) {
                $stmt = $db->prepare("UPDATE users SET facebook_id = ? WHERE id = ?");
                $stmt->execute([$facebookId, $user['id']]);
            }
            
            completeLogin($user, false);
        } else {
            // Create new user
            $stmt = $db->prepare("
                INSERT INTO users (name, email, facebook_id, profile_image, account_type, role, 
                                 email_verified_at, referral_code, created_at) 
                VALUES (?, ?, ?, ?, 'affiliate', 'user', NOW(), ?, NOW())
            ");
            $referralCode = strtoupper(substr(md5($email . time()), 0, 8));
            $stmt->execute([$name, $email, $facebookId, $profileImage, $referralCode]);
            
            $userId = $db->lastInsertId();
            
            // Create wallet
            $stmt = $db->prepare("INSERT INTO wallets (user_id, balance, created_at) VALUES (?, 0, NOW())");
            $stmt->execute([$userId]);
            
            logActivity($userId, 'registration_facebook', []);
            
            $newUser = [
                'id' => $userId,
                'name' => $name,
                'email' => $email,
                'account_type' => 'affiliate',
                'role' => 'user',
                'profile_image' => $profileImage,
                'phone' => null,
                'email_verified_at' => date('Y-m-d H:i:s'),
                'two_factor_enabled' => false
            ];
            
            completeLogin($newUser, false);
        }
        
    } catch (Exception $e) {
        error_log('Facebook OAuth error: ' . $e->getMessage());
        jsonResponse(false, 'Facebook authentication failed', null, 500);
    }
}

/**
 * Check current session
 */
function handleCheckSession() {
    $authUser = getAuthUser();
    
    if ($authUser) {
        try {
            $db = getDB();
            $stmt = $db->prepare("
                SELECT id, name, email, account_type, role, profile_image, phone,
                       email_verified_at, two_factor_enabled
                FROM users WHERE id = ? AND is_active = 1
            ");
            $stmt->execute([$authUser['user_id']]);
            $user = $stmt->fetch(PDO::FETCH_ASSOC);
            
            if ($user) {
                jsonResponse(true, 'Session valid', [
                    'user' => [
                        'id' => $user['id'],
                        'name' => $user['name'],
                        'email' => $user['email'],
                        'account_type' => $user['account_type'],
                        'role' => $user['role'],
                        'profile_image' => $user['profile_image'],
                        'email_verified' => !empty($user['email_verified_at']),
                        'two_factor_enabled' => (bool)$user['two_factor_enabled']
                    ]
                ]);
            }
        } catch (Exception $e) {
            // Fall through to invalid session
        }
    }
    
    jsonResponse(false, 'Invalid or expired session', null, 401);
}

/**
 * Handle password change
 */
function handleChangePassword($input) {
    requireLogin();
    
    $currentPassword = $input['current_password'] ?? $_POST['current_password'] ?? '';
    $newPassword = $input['new_password'] ?? $_POST['new_password'] ?? '';
    $confirmPassword = $input['confirm_password'] ?? $_POST['confirm_password'] ?? '';
    
    if (empty($currentPassword) || empty($newPassword)) {
        jsonResponse(false, 'Current and new password required', null, 400);
    }
    
    if (!validatePassword($newPassword)) {
        jsonResponse(false, 'New password must be at least 8 characters with uppercase, lowercase, and number', null, 400);
    }
    
    if ($newPassword !== $confirmPassword) {
        jsonResponse(false, 'New passwords do not match', null, 400);
    }
    
    try {
        $db = getDB();
        
        // Verify current password
        $stmt = $db->prepare("SELECT password FROM users WHERE id = ?");
        $stmt->execute([$_SESSION['user_id']]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!password_verify($currentPassword, $user['password'])) {
            jsonResponse(false, 'Current password is incorrect', null, 401);
        }
        
        // Update password
        $hashedPassword = password_hash($newPassword, PASSWORD_BCRYPT, ['cost' => HASH_COST]);
        
        $stmt = $db->prepare("UPDATE users SET password = ?, updated_at = NOW() WHERE id = ?");
        $stmt->execute([$hashedPassword, $_SESSION['user_id']]);
        
        // Invalidate all refresh tokens
        $stmt = $db->prepare("DELETE FROM refresh_tokens WHERE user_id = ?");
        $stmt->execute([$_SESSION['user_id']]);
        
        logActivity($_SESSION['user_id'], 'password_changed', []);
        
        jsonResponse(true, 'Password changed successfully');
        
    } catch (PDOException $e) {
        error_log('Change password error: ' . $e->getMessage());
        jsonResponse(false, 'Failed to change password', null, 500);
    }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

/**
 * Generate TOTP secret
 */
function generateTOTPSecret($length = 16) {
    $chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    $secret = '';
    for ($i = 0; $i < $length; $i++) {
        $secret .= $chars[random_int(0, strlen($chars) - 1)];
    }
    return $secret;
}

/**
 * Verify TOTP code
 */
function verifyTOTP($secret, $code, $window = 1) {
    $code = str_replace(' ', '', $code);
    
    if (strlen($code) !== TOTP_DIGITS) {
        return false;
    }
    
    $timestamp = floor(time() / TOTP_PERIOD);
    
    for ($i = -$window; $i <= $window; $i++) {
        $expectedCode = generateTOTP($secret, $timestamp + $i);
        if (hash_equals($expectedCode, $code)) {
            return true;
        }
    }
    
    return false;
}

/**
 * Generate TOTP code
 */
function generateTOTP($secret, $timestamp) {
    // Decode base32 secret
    $secret = base32Decode($secret);
    
    // Pack timestamp
    $time = pack('N*', 0) . pack('N*', $timestamp);
    
    // Generate HMAC
    $hash = hash_hmac('sha1', $time, $secret, true);
    
    // Get offset
    $offset = ord(substr($hash, -1)) & 0x0F;
    
    // Get 4 bytes from offset
    $code = (
        ((ord($hash[$offset]) & 0x7F) << 24) |
        ((ord($hash[$offset + 1]) & 0xFF) << 16) |
        ((ord($hash[$offset + 2]) & 0xFF) << 8) |
        (ord($hash[$offset + 3]) & 0xFF)
    ) % pow(10, TOTP_DIGITS);
    
    return str_pad($code, TOTP_DIGITS, '0', STR_PAD_LEFT);
}

/**
 * Base32 decode
 */
function base32Decode($input) {
    $map = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    $input = strtoupper($input);
    $input = str_replace('=', '', $input);
    
    $output = '';
    $v = 0;
    $vbits = 0;
    
    for ($i = 0; $i < strlen($input); $i++) {
        $v <<= 5;
        $v += strpos($map, $input[$i]);
        $vbits += 5;
        
        if ($vbits >= 8) {
            $vbits -= 8;
            $output .= chr(($v >> $vbits) & 0xFF);
        }
    }
    
    return $output;
}

/**
 * Verify Google ID token (simplified)
 */
function verifyGoogleToken($idToken) {
    // In production, use Google API client library
    // This is a simplified version that decodes the JWT
    
    $parts = explode('.', $idToken);
    if (count($parts) !== 3) {
        return null;
    }
    
    $payload = json_decode(base64_decode(str_replace(['-', '_'], ['+', '/'], $parts[1])), true);
    
    if (!$payload) {
        return null;
    }
    
    // Verify issuer
    if (!in_array($payload['iss'] ?? '', ['accounts.google.com', 'https://accounts.google.com'])) {
        return null;
    }
    
    // Verify audience (should match your Google Client ID)
    if (($payload['aud'] ?? '') !== GOOGLE_CLIENT_ID) {
        return null;
    }
    
    // Verify expiration
    if (($payload['exp'] ?? 0) < time()) {
        return null;
    }
    
    return $payload;
}

/**
 * Verify Facebook access token
 */
function verifyFacebookToken($accessToken) {
    // Get user info from Facebook Graph API
    $url = "https://graph.facebook.com/me?fields=id,name,email,picture&access_token=" . urlencode($accessToken);
    
    $ch = curl_init();
    curl_setopt($ch, CURLOPT_URL, $url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_SSL_VERIFYPEER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 10);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    
    if ($httpCode !== 200) {
        return null;
    }
    
    $data = json_decode($response, true);
    
    if (!isset($data['id'])) {
        return null;
    }
    
    return $data;
}

?>
