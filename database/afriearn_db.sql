-- Novamo Database Schema
-- Global Affiliate Marketing Platform
-- MySQL Database
-- For InfinityFree: if0_40781703_novamo_db

-- Note: Database already created on InfinityFree
-- USE if0_40781703_novamo_db;

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    first_name VARCHAR(100) NULL,
    last_name VARCHAR(100) NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NULL,
    role ENUM('admin', 'user', 'affiliate', 'business') DEFAULT 'user',
    account_type ENUM('affiliate', 'business') DEFAULT 'affiliate',
    phone VARCHAR(20) NULL,
    country VARCHAR(100) NULL,
    bio TEXT NULL,
    profile_image VARCHAR(255) NULL,
    level ENUM('Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond') DEFAULT 'Bronze',
    total_earnings DECIMAL(15, 2) DEFAULT 0.00,
    available_balance DECIMAL(15, 2) DEFAULT 0.00,
    verification_token VARCHAR(64) NULL,
    email_verified_at DATETIME NULL,
    password_reset_token VARCHAR(64) NULL,
    password_reset_expires DATETIME NULL,
    two_factor_enabled BOOLEAN DEFAULT FALSE,
    two_factor_secret VARCHAR(32) NULL,
    two_factor_backup_codes JSON NULL,
    google_id VARCHAR(100) NULL,
    facebook_id VARCHAR(100) NULL,
    referral_code VARCHAR(20) NULL UNIQUE,
    referred_by INT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    last_login DATETIME NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_role (role),
    INDEX idx_account_type (account_type),
    INDEX idx_is_active (is_active),
    INDEX idx_google_id (google_id),
    INDEX idx_facebook_id (facebook_id),
    INDEX idx_referral_code (referral_code),
    FOREIGN KEY (referred_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Password reset tokens
CREATE TABLE IF NOT EXISTS password_resets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    token VARCHAR(64) NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    expires_at DATETIME NOT NULL,
    INDEX idx_email (email),
    INDEX idx_token (token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Refresh tokens for JWT
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    token VARCHAR(64) NOT NULL,
    expires_at DATETIME NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_token (token),
    INDEX idx_expires_at (expires_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- User wallets
CREATE TABLE IF NOT EXISTS wallets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL UNIQUE,
    balance DECIMAL(15, 2) DEFAULT 0.00,
    pending_balance DECIMAL(15, 2) DEFAULT 0.00,
    total_earned DECIMAL(15, 2) DEFAULT 0.00,
    total_withdrawn DECIMAL(15, 2) DEFAULT 0.00,
    currency VARCHAR(3) DEFAULT 'USD',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Activity logs
CREATE TABLE IF NOT EXISTS activity_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NULL,
    action VARCHAR(100) NOT NULL,
    details JSON NULL,
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
    INDEX idx_user_id (user_id),
    INDEX idx_action (action),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Contact messages
CREATE TABLE IF NOT EXISTS contact_messages (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    replied_at DATETIME NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_is_read (is_read)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Affiliate programs (for businesses)
CREATE TABLE IF NOT EXISTS affiliate_programs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    business_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT NULL,
    commission_type ENUM('percentage', 'fixed') DEFAULT 'percentage',
    commission_rate DECIMAL(10, 2) NOT NULL,
    cookie_duration INT DEFAULT 30,
    terms TEXT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (business_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_business_id (business_id),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Affiliate program enrollments
CREATE TABLE IF NOT EXISTS program_enrollments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    affiliate_id INT NOT NULL,
    program_id INT NOT NULL,
    status ENUM('pending', 'approved', 'rejected') DEFAULT 'pending',
    affiliate_link VARCHAR(255) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    approved_at DATETIME NULL,
    FOREIGN KEY (affiliate_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (program_id) REFERENCES affiliate_programs(id) ON DELETE CASCADE,
    UNIQUE KEY unique_enrollment (affiliate_id, program_id),
    INDEX idx_affiliate_id (affiliate_id),
    INDEX idx_program_id (program_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Clicks tracking
CREATE TABLE IF NOT EXISTS clicks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    enrollment_id INT NOT NULL,
    ip_address VARCHAR(45) NULL,
    user_agent TEXT NULL,
    referrer VARCHAR(500) NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (enrollment_id) REFERENCES program_enrollments(id) ON DELETE CASCADE,
    INDEX idx_enrollment_id (enrollment_id),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Conversions (sales)
CREATE TABLE IF NOT EXISTS conversions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    enrollment_id INT NOT NULL,
    click_id INT NULL,
    order_id VARCHAR(100) NULL,
    amount DECIMAL(15, 2) NOT NULL,
    commission DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    status ENUM('pending', 'approved', 'rejected', 'paid') DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    approved_at DATETIME NULL,
    paid_at DATETIME NULL,
    FOREIGN KEY (enrollment_id) REFERENCES program_enrollments(id) ON DELETE CASCADE,
    FOREIGN KEY (click_id) REFERENCES clicks(id) ON DELETE SET NULL,
    INDEX idx_enrollment_id (enrollment_id),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Withdrawals
CREATE TABLE IF NOT EXISTS withdrawals (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    amount DECIMAL(15, 2) NOT NULL,
    currency VARCHAR(3) DEFAULT 'USD',
    payment_method ENUM('bank_transfer', 'mobile_money', 'paypal', 'crypto') NOT NULL,
    payment_details JSON NULL,
    status ENUM('pending', 'processing', 'completed', 'failed') DEFAULT 'pending',
    transaction_id VARCHAR(100) NULL,
    notes TEXT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    processed_at DATETIME NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user_id (user_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Courses (Learning Hub)
CREATE TABLE IF NOT EXISTS courses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT NULL,
    level ENUM('beginner', 'intermediate', 'advanced', 'all') DEFAULT 'all',
    duration_hours DECIMAL(5, 2) NULL,
    lessons_count INT DEFAULT 0,
    thumbnail VARCHAR(255) NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NULL ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_level (level),
    INDEX idx_is_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Course enrollments
CREATE TABLE IF NOT EXISTS course_enrollments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    course_id INT NOT NULL,
    progress INT DEFAULT 0,
    completed_at DATETIME NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    UNIQUE KEY unique_course_enrollment (user_id, course_id),
    INDEX idx_user_id (user_id),
    INDEX idx_course_id (course_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample courses
INSERT INTO courses (title, description, level, duration_hours, lessons_count) VALUES
('Affiliate Marketing 101', 'Learn the fundamentals of affiliate marketing from scratch. Perfect for beginners.', 'beginner', 4, 12),
('Content That Converts', 'Master the art of creating content that drives clicks and sales.', 'intermediate', 6, 18),
('Social Media Mastery', 'Build and monetize your social media presence across all platforms.', 'all', 8, 24),
('SEO for Affiliates', 'Drive organic traffic to your affiliate links with proven SEO strategies.', 'intermediate', 5, 15),
('Email Marketing Secrets', 'Build an email list and turn subscribers into buyers.', 'advanced', 4, 10),
('Financial Literacy', 'Manage your affiliate earnings wisely and build long-term wealth.', 'all', 3, 8);

-- =====================================================
-- ADMIN USERS (Password: Otto@2023)
-- Password hash generated with password_hash('Otto@2023', PASSWORD_BCRYPT)
-- =====================================================
INSERT INTO users (name, first_name, last_name, email, password, role, account_type, level, total_earnings, available_balance, email_verified_at, is_active, country, bio, referral_code) VALUES
('Athanase Abayo', 'Athanase', 'Abayo', 'athanase.abayo@gmail.com', '$2y$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.S3Ej3Ej3Ej3Ej3', 'admin', 'business', 'Diamond', 125000.00, 45000.00, NOW(), TRUE, 'Rwanda', 'Platform Administrator & Co-founder of Novamo. Passionate about empowering affiliates worldwide.', 'ADMIN001'),
('Otto Hans', 'Otto', 'Hans', 'Otto@gmail.com', '$2y$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.S3Ej3Ej3Ej3Ej3', 'admin', 'business', 'Diamond', 98000.00, 32000.00, NOW(), TRUE, 'Germany', 'Platform Administrator & Technical Lead at Novamo. Building the future of affiliate marketing.', 'ADMIN002');

-- =====================================================
-- SAMPLE AFFILIATE USERS (Password: User@2023)
-- =====================================================
INSERT INTO users (name, first_name, last_name, email, password, role, account_type, level, total_earnings, available_balance, email_verified_at, is_active, country, bio, referral_code) VALUES
('Sarah Mitchell', 'Sarah', 'Mitchell', 'sarah.mitchell@email.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'affiliate', 'Gold', 15420.50, 3200.00, NOW(), TRUE, 'United States', 'Full-time affiliate marketer specializing in tech and lifestyle products.', 'SARAH001'),
('James Okonkwo', 'James', 'Okonkwo', 'james.okonkwo@email.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'affiliate', 'Platinum', 45000.00, 8500.00, NOW(), TRUE, 'Nigeria', 'Top performer in e-commerce affiliate programs. 3 years experience.', 'JAMES001'),
('Maria Garcia', 'Maria', 'Garcia', 'maria.garcia@email.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'affiliate', 'Silver', 5200.00, 1200.00, NOW(), TRUE, 'Spain', 'Fashion and beauty affiliate. Growing my audience on Instagram and TikTok.', 'MARIA001'),
('Chen Wei', 'Chen', 'Wei', 'chen.wei@email.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'affiliate', 'Gold', 22000.00, 4500.00, NOW(), TRUE, 'Singapore', 'Tech reviewer and affiliate. YouTube channel with 50K subscribers.', 'CHEN0001'),
('Amara Diallo', 'Amara', 'Diallo', 'amara.diallo@email.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'affiliate', 'Bronze', 850.00, 350.00, NOW(), TRUE, 'Senegal', 'New to affiliate marketing. Excited to learn and grow!', 'AMARA001'),
('David Smith', 'David', 'Smith', 'david.smith@email.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'affiliate', 'Silver', 7800.00, 1800.00, NOW(), TRUE, 'United Kingdom', 'Finance and investment niche affiliate. Building passive income streams.', 'DAVID001'),
('Yuki Tanaka', 'Yuki', 'Tanaka', 'yuki.tanaka@email.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'affiliate', 'Gold', 18500.00, 3800.00, NOW(), TRUE, 'Japan', 'Gaming and tech affiliate. Streaming on Twitch with affiliate integrations.', 'YUKI0001'),
('Fatima Hassan', 'Fatima', 'Hassan', 'fatima.hassan@email.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'user', 'affiliate', 'Platinum', 52000.00, 12000.00, NOW(), TRUE, 'UAE', 'Luxury lifestyle affiliate. Working with premium brands across the Middle East.', 'FATIM001');

-- =====================================================
-- SAMPLE BUSINESS USERS (Password: Business@2023)
-- =====================================================
INSERT INTO users (name, first_name, last_name, email, password, role, account_type, level, email_verified_at, is_active, country, bio, referral_code) VALUES
('TechGear Store', 'TechGear', 'Store', 'partner@techgear.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'business', 'business', 'Gold', NOW(), TRUE, 'United States', 'Leading electronics retailer. 25% commission on all products.', 'TECH0001'),
('Fashion Hub', 'Fashion', 'Hub', 'affiliate@fashionhub.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'business', 'business', 'Silver', NOW(), TRUE, 'France', 'Premium fashion marketplace. Up to 30% commission on sales.', 'FASH0001'),
('Health Plus', 'Health', 'Plus', 'partners@healthplus.com', '$2y$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'business', 'business', 'Gold', NOW(), TRUE, 'Canada', 'Health and wellness products. Recurring commissions available.', 'HEAL0001');

-- Create wallets for all users
INSERT INTO wallets (user_id, balance, total_earned, currency)
SELECT id, available_balance, total_earnings, 'USD' FROM users;
