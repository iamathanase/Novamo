<?php
/**
 * User API
 * AfriEarn - Africa's #1 Affiliate Marketing Platform
 */

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT');
header('Access-Control-Allow-Headers: Content-Type');

require_once __DIR__ . '/../config/config.php';

$method = $_SERVER['REQUEST_METHOD'];

switch ($method) {
    case 'GET':
        // Get current user profile
        requireLogin();
        $user = getCurrentUser();
        
        if ($user) {
            jsonResponse(true, 'User profile retrieved', $user);
        } else {
            jsonResponse(false, 'User not found');
        }
        break;
        
    case 'PUT':
        // Update user profile
        requireLogin();
        
        $input = json_decode(file_get_contents('php://input'), true);
        
        $name = isset($input['name']) ? sanitize($input['name']) : '';
        
        if (empty($name)) {
            jsonResponse(false, 'Name is required');
        }
        
        try {
            $db = getDB();
            $stmt = $db->prepare("UPDATE users SET name = ?, updated_at = NOW() WHERE id = ?");
            $stmt->execute([$name, $_SESSION['user_id']]);
            
            $_SESSION['user_name'] = $name;
            
            jsonResponse(true, 'Profile updated successfully');
        } catch (PDOException $e) {
            jsonResponse(false, 'Failed to update profile');
        }
        break;
        
    default:
        jsonResponse(false, 'Invalid request method');
}
?>
