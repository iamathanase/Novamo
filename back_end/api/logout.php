<?php
/**
 * User Logout API
 * AfriEarn - Africa's #1 Affiliate Marketing Platform
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET');
header('Access-Control-Allow-Headers: Content-Type');

require_once __DIR__ . '/../config/config.php';

// Destroy session
session_unset();
session_destroy();

jsonResponse(true, 'Logged out successfully');
?>
