/**
 * Novamo Authentication System
 * Handles user login, logout, and session management
 */

// User database (simulating backend)
const usersDB = [
    // Admin Users
    {
        id: 1,
        firstName: 'Athanase',
        lastName: 'Abayo',
        email: 'athanase.abayo@gmail.com',
        password: 'Otto@2023',
        role: 'admin',
        level: 'Diamond',
        totalEarnings: 125000.00,
        availableBalance: 45000.00,
        country: 'Rwanda',
        bio: 'Platform Administrator & Co-founder of Novamo.',
        avatar: null
    },
    {
        id: 2,
        firstName: 'Otto',
        lastName: 'Hans',
        email: 'Otto@gmail.com',
        password: 'Otto@2023',
        role: 'admin',
        level: 'Diamond',
        totalEarnings: 98000.00,
        availableBalance: 32000.00,
        country: 'Germany',
        bio: 'Platform Administrator & Technical Lead at Novamo.',
        avatar: null
    },
    // Sample Affiliate Users
    {
        id: 3,
        firstName: 'Sarah',
        lastName: 'Mitchell',
        email: 'sarah.mitchell@email.com',
        password: 'User@2023',
        role: 'affiliate',
        level: 'Gold',
        totalEarnings: 15420.50,
        availableBalance: 3200.00,
        country: 'United States',
        bio: 'Full-time affiliate marketer specializing in tech and lifestyle products.',
        avatar: null
    },
    {
        id: 4,
        firstName: 'James',
        lastName: 'Okonkwo',
        email: 'james.okonkwo@email.com',
        password: 'User@2023',
        role: 'affiliate',
        level: 'Platinum',
        totalEarnings: 45000.00,
        availableBalance: 8500.00,
        country: 'Nigeria',
        bio: 'Top performer in e-commerce affiliate programs.',
        avatar: null
    },
    {
        id: 5,
        firstName: 'Maria',
        lastName: 'Garcia',
        email: 'maria.garcia@email.com',
        password: 'User@2023',
        role: 'affiliate',
        level: 'Silver',
        totalEarnings: 5200.00,
        availableBalance: 1200.00,
        country: 'Spain',
        bio: 'Fashion and beauty affiliate.',
        avatar: null
    },
    {
        id: 6,
        firstName: 'Chen',
        lastName: 'Wei',
        email: 'chen.wei@email.com',
        password: 'User@2023',
        role: 'affiliate',
        level: 'Gold',
        totalEarnings: 22000.00,
        availableBalance: 4500.00,
        country: 'Singapore',
        bio: 'Tech reviewer and affiliate.',
        avatar: null
    },
    {
        id: 7,
        firstName: 'Amara',
        lastName: 'Diallo',
        email: 'amara.diallo@email.com',
        password: 'User@2023',
        role: 'affiliate',
        level: 'Bronze',
        totalEarnings: 850.00,
        availableBalance: 350.00,
        country: 'Senegal',
        bio: 'New to affiliate marketing. Excited to learn and grow!',
        avatar: null
    },
    {
        id: 8,
        firstName: 'David',
        lastName: 'Smith',
        email: 'david.smith@email.com',
        password: 'User@2023',
        role: 'affiliate',
        level: 'Silver',
        totalEarnings: 7800.00,
        availableBalance: 1800.00,
        country: 'United Kingdom',
        bio: 'Finance and investment niche affiliate.',
        avatar: null
    },
    {
        id: 9,
        firstName: 'Yuki',
        lastName: 'Tanaka',
        email: 'yuki.tanaka@email.com',
        password: 'User@2023',
        role: 'affiliate',
        level: 'Gold',
        totalEarnings: 18500.00,
        availableBalance: 3800.00,
        country: 'Japan',
        bio: 'Gaming and tech affiliate.',
        avatar: null
    },
    {
        id: 10,
        firstName: 'Fatima',
        lastName: 'Hassan',
        email: 'fatima.hassan@email.com',
        password: 'User@2023',
        role: 'affiliate',
        level: 'Platinum',
        totalEarnings: 52000.00,
        availableBalance: 12000.00,
        country: 'UAE',
        bio: 'Luxury lifestyle affiliate.',
        avatar: null
    }
];

// Auth class
class Auth {
    constructor() {
        this.currentUser = this.getStoredUser();
    }

    // Login user
    login(email, password) {
        const user = usersDB.find(u => 
            u.email.toLowerCase() === email.toLowerCase() && 
            u.password === password
        );

        if (user) {
            // Store user without password
            const userData = { ...user };
            delete userData.password;
            
            localStorage.setItem('novamo_user', JSON.stringify(userData));
            localStorage.setItem('novamo_logged_in', 'true');
            this.currentUser = userData;
            
            return { success: true, user: userData, isAdmin: user.role === 'admin' };
        }

        return { success: false, message: 'Invalid email or password' };
    }

    // Logout user
    logout() {
        localStorage.removeItem('novamo_user');
        localStorage.removeItem('novamo_logged_in');
        this.currentUser = null;
        window.location.href = 'login.html';
    }

    // Check if user is logged in
    isLoggedIn() {
        return localStorage.getItem('novamo_logged_in') === 'true' && this.currentUser !== null;
    }

    // Get stored user
    getStoredUser() {
        const userData = localStorage.getItem('novamo_user');
        return userData ? JSON.parse(userData) : null;
    }

    // Get current user
    getCurrentUser() {
        return this.currentUser;
    }

    // Check if user is admin
    isAdmin() {
        return this.currentUser && this.currentUser.role === 'admin';
    }

    // Update user data in storage
    updateUser(updates) {
        if (this.currentUser) {
            this.currentUser = { ...this.currentUser, ...updates };
            localStorage.setItem('novamo_user', JSON.stringify(this.currentUser));
            
            // Also update the profile manager if it exists
            if (window.profileManager) {
                window.profileManager.update(updates);
            }
        }
    }

    // Get user avatar (returns image URL or null)
    getAvatar() {
        if (this.currentUser && this.currentUser.avatar) {
            return this.currentUser.avatar;
        }
        // Check profile manager as fallback
        if (window.profileManager && window.profileManager.profile.avatar) {
            return window.profileManager.profile.avatar;
        }
        return null;
    }

    // Get user initials
    getInitials() {
        if (this.currentUser) {
            return `${this.currentUser.firstName[0]}${this.currentUser.lastName[0]}`.toUpperCase();
        }
        return 'AA';
    }

    // Get full name
    getFullName() {
        if (this.currentUser) {
            return `${this.currentUser.firstName} ${this.currentUser.lastName}`;
        }
        return 'Athanase Abayo';
    }

    // Register new user
    register(userData) {
        // Check if email already exists
        const exists = usersDB.find(u => u.email.toLowerCase() === userData.email.toLowerCase());
        if (exists) {
            return { success: false, message: 'Email already registered' };
        }

        // Create new user
        const newUser = {
            id: usersDB.length + 1,
            firstName: userData.firstName,
            lastName: userData.lastName,
            email: userData.email,
            password: userData.password,
            role: 'affiliate',
            level: 'Bronze',
            totalEarnings: 0,
            availableBalance: 0,
            country: '',
            bio: '',
            avatar: null
        };

        usersDB.push(newUser);

        // Auto login after registration
        return this.login(userData.email, userData.password);
    }
}

// Create global auth instance
const auth = new Auth();

// Protect dashboard pages
function requireAuth() {
    if (!auth.isLoggedIn()) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Update UI with user data
function updateUserUI() {
    const user = auth.getCurrentUser();
    if (!user) return;

    // Update all user name displays
    document.querySelectorAll('.user-name').forEach(el => {
        el.textContent = auth.getFullName();
    });

    // Update all user avatars - check for profile picture first
    document.querySelectorAll('.user-avatar').forEach(el => {
        const avatar = auth.getAvatar();
        if (avatar) {
            el.style.backgroundImage = `url(${avatar})`;
            el.style.backgroundSize = 'cover';
            el.style.backgroundPosition = 'center';
            el.textContent = '';
            el.classList.add('has-image');
        } else {
            el.style.backgroundImage = '';
            el.textContent = auth.getInitials();
            el.classList.remove('has-image');
        }
    });

    // Update user role/level displays
    document.querySelectorAll('.user-role').forEach(el => {
        el.textContent = `${user.level} ${user.role === 'admin' ? 'Admin' : 'Affiliate'}`;
    });

    // Update welcome message if exists
    const welcomeTitle = document.querySelector('.dashboard-title');
    if (welcomeTitle && welcomeTitle.textContent.includes('Welcome back')) {
        welcomeTitle.textContent = `Welcome back, ${user.firstName}! 👋`;
    }

    // Update balance displays
    document.querySelectorAll('[data-balance]').forEach(el => {
        el.textContent = `$${user.availableBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    });

    // Update earnings displays
    document.querySelectorAll('[data-earnings]').forEach(el => {
        el.textContent = `$${user.totalEarnings.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;
    });
}

// Initialize auth on page load
document.addEventListener('DOMContentLoaded', () => {
    // Check if on dashboard page
    if (window.location.pathname.includes('dashboard')) {
        if (requireAuth()) {
            updateUserUI();
        }
    }
    
    // Handle logout links
    document.querySelectorAll('a[href="index.html"]').forEach(link => {
        if (link.textContent.trim().toLowerCase() === 'logout') {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                auth.logout();
            });
        }
    });
});
