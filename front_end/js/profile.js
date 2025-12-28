/**
 * Novamo Profile Management System
 * Handles user profile data with localStorage persistence
 */

// Default profile data
const defaultProfile = {
    firstName: 'Athanase',
    lastName: 'Abayo',
    email: 'athanase.abayo@gmail.com',
    phone: '+250 788 123 456',
    username: 'athanase_abayo',
    bio: 'Platform Administrator & Co-founder of Novamo. Passionate about empowering affiliates worldwide.',
    website: 'https://novamo.com',
    country: 'Rwanda',
    avatar: null,
    avatarInitials: 'AA',
    level: 'Diamond',
    social: {
        twitter: '@athanase_novamo',
        youtube: '',
        instagram: '@athanase.abayo',
        tiktok: ''
    },
    preferences: {
        language: 'en-US',
        timezone: 'Africa/Kigali',
        currency: 'USD',
        dateFormat: 'MM/DD/YYYY'
    },
    notifications: {
        salesAlerts: true,
        payoutAlerts: true,
        weeklyReport: true,
        newPrograms: false,
        browserNotifications: true,
        soundAlerts: true,
        achievementAlerts: true
    },
    joinDate: '2025-01-01'
};

// Profile Manager Class
class ProfileManager {
    constructor() {
        this.storageKey = 'novamo_user_profile';
        this.profile = this.load();
        this.listeners = [];
    }
    
    // Load profile from localStorage
    load() {
        try {
            const saved = localStorage.getItem(this.storageKey);
            if (saved) {
                return { ...defaultProfile, ...JSON.parse(saved) };
            }
        } catch (e) {
            console.error('Error loading profile:', e);
        }
        return { ...defaultProfile };
    }

    // Save profile to localStorage
    save() {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(this.profile));
            this.notifyListeners();
            return true;
        } catch (e) {
            console.error('Error saving profile:', e);
            return false;
        }
    }
    
    // Update profile fields
    update(updates) {
        this.profile = { ...this.profile, ...updates };
        return this.save();
    }
    
    // Update nested fields (like social or preferences)
    updateNested(key, updates) {
        if (this.profile[key]) {
            this.profile[key] = { ...this.profile[key], ...updates };
            return this.save();
        }
        return false;
    }
    
    // Get full name
    getFullName() {
        return `${this.profile.firstName} ${this.profile.lastName}`;
    }
    
    // Get initials for avatar
    getInitials() {
        const first = this.profile.firstName?.charAt(0) || '';
        const last = this.profile.lastName?.charAt(0) || '';
        return (first + last).toUpperCase() || 'U';
    }
    
    // Subscribe to profile changes
    subscribe(callback) {
        this.listeners.push(callback);
        return () => {
            this.listeners = this.listeners.filter(l => l !== callback);
        };
    }
    
    // Notify all listeners of changes
    notifyListeners() {
        this.listeners.forEach(callback => callback(this.profile));
    }
    
    // Reset to defaults
    reset() {
        this.profile = { ...defaultProfile };
        return this.save();
    }
    
    // Export profile data
    export() {
        return JSON.stringify(this.profile, null, 2);
    }
}

// Create global instance
const profileManager = new ProfileManager();

// Update all UI elements that display profile info
function updateProfileUI() {
    const profile = profileManager.profile;
    const initials = profileManager.getInitials();
    const fullName = profileManager.getFullName();
    
    // Update all avatar elements - check for profile picture first
    document.querySelectorAll('.user-avatar, .avatar-placeholder').forEach(el => {
        if (profile.avatar) {
            // User has uploaded a profile picture
            el.style.backgroundImage = `url(${profile.avatar})`;
            el.style.backgroundSize = 'cover';
            el.style.backgroundPosition = 'center';
            el.textContent = '';
            el.classList.add('has-image');
        } else {
            // Show initials
            el.style.backgroundImage = '';
            el.textContent = initials;
            el.classList.remove('has-image');
        }
    });
    
    // Also update admin avatar elements
    document.querySelectorAll('.admin-user-avatar, .admin-user-cell-avatar').forEach(el => {
        if (profile.avatar && !el.classList.contains('business')) {
            el.style.backgroundImage = `url(${profile.avatar})`;
            el.style.backgroundSize = 'cover';
            el.style.backgroundPosition = 'center';
            el.textContent = '';
            el.classList.add('has-image');
        } else if (!el.classList.contains('business') && !el.classList.contains('admin')) {
            el.style.backgroundImage = '';
            el.textContent = initials;
            el.classList.remove('has-image');
        }
    });
    
    // Update name displays
    document.querySelectorAll('.user-name, .profile-info-header h3').forEach(el => {
        el.textContent = fullName;
    });
    
    // Update email displays
    document.querySelectorAll('.profile-info-header p').forEach(el => {
        if (el.textContent.includes('@')) {
            el.textContent = profile.email;
        }
    });
    
    // Update header user info
    const userInfo = document.querySelector('.user-info .user-name');
    if (userInfo) userInfo.textContent = fullName;
}

// Initialize profile form with current data
function initProfileForm() {
    const profile = profileManager.profile;
    
    // Map form fields to profile data
    const fieldMappings = {
        'firstName': profile.firstName,
        'lastName': profile.lastName,
        'email': profile.email,
        'phone': profile.phone,
        'username': profile.username,
        'bio': profile.bio,
        'website': profile.website,
        'country': profile.country
    };
    
    // Populate form fields
    Object.entries(fieldMappings).forEach(([field, value]) => {
        const input = document.getElementById(`profile-${field}`);
        if (input) {
            input.value = value || '';
        }
    });
    
    // Populate social links
    const socialMappings = {
        'twitter': profile.social?.twitter || '',
        'youtube': profile.social?.youtube || '',
        'instagram': profile.social?.instagram || '',
        'tiktok': profile.social?.tiktok || ''
    };
    
    Object.entries(socialMappings).forEach(([field, value]) => {
        const input = document.getElementById(`profile-${field}`);
        if (input) {
            input.value = value || '';
        }
    });
    
    // Update bio counter
    const bioInput = document.getElementById('profile-bio');
    const bioCount = document.getElementById('bio-count');
    if (bioInput && bioCount) {
        bioCount.textContent = bioInput.value.length;
    }
    
    // Load avatar if exists
    if (profile.avatar) {
        document.querySelectorAll('.avatar-placeholder').forEach(el => {
            el.style.backgroundImage = `url(${profile.avatar})`;
            el.style.backgroundSize = 'cover';
            el.style.backgroundPosition = 'center';
            el.textContent = '';
        });
    }
}


// Save profile from form
function saveProfileForm() {
    const updates = {};
    
    // Get form values
    const fields = ['firstName', 'lastName', 'email', 'phone', 'username', 'bio', 'website', 'country'];
    
    fields.forEach(field => {
        const input = document.getElementById(`profile-${field}`);
        if (input) {
            updates[field] = input.value.trim();
        }
    });
    
    // Update profile
    profileManager.update(updates);
    
    // Update UI
    updateProfileUI();
    
    // Show success notification
    if (window.NovanoEngagement) {
        window.NovanoEngagement.notify('info', 'Profile Updated', 'Your changes have been saved successfully.');
    }
    
    return true;
}

// Save social links from form
function saveSocialLinksForm() {
    const socialUpdates = {};
    const socialFields = ['twitter', 'youtube', 'instagram', 'tiktok'];
    
    socialFields.forEach(field => {
        const input = document.getElementById(`profile-${field}`);
        if (input) {
            socialUpdates[field] = input.value.trim();
        }
    });
    
    // Update social links
    profileManager.updateNested('social', socialUpdates);
    
    // Show success notification
    if (window.NovanoEngagement) {
        window.NovanoEngagement.notify('info', 'Social Links Updated', 'Your social links have been saved.');
    }
    
    return true;
}

// Handle avatar upload
function handleAvatarUpload(file) {
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
        if (window.NovanoEngagement) {
            window.NovanoEngagement.notify('error', 'Invalid File', 'Please upload an image file.');
        }
        return;
    }
    
    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
        if (window.NovanoEngagement) {
            window.NovanoEngagement.notify('error', 'File Too Large', 'Please upload an image smaller than 5MB.');
        }
        return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
        const avatarData = e.target.result;
        profileManager.update({ avatar: avatarData });
        
        // Also update the auth user data if logged in
        if (window.auth && auth.isLoggedIn()) {
            auth.updateUser({ avatar: avatarData });
        }
        
        // Update all avatar displays across the page
        updateProfileUI();
        
        if (window.NovanoEngagement) {
            window.NovanoEngagement.notify('info', 'Avatar Updated', 'Your profile photo has been changed.');
        }
    };
    reader.readAsDataURL(file);
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    // Update UI with current profile
    updateProfileUI();
    
    // Initialize form if on settings page
    if (window.location.pathname.includes('settings')) {
        initProfileForm();
    }
    
    // Subscribe to profile changes
    profileManager.subscribe(updateProfileUI);
});

// Export for global access
window.NovamoProfile = {
    manager: profileManager,
    save: saveProfileForm,
    saveSocial: saveSocialLinksForm,
    update: updateProfileUI,
    init: initProfileForm,
    handleAvatar: handleAvatarUpload
};
