// AfriEarn - Main JavaScript

document.addEventListener('DOMContentLoaded', function() {
    initNavbar();
    initAnimations();
    initForms();
});

// Navbar functionality
function initNavbar() {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    const menuIcon = document.getElementById('menu-icon');
    const closeIcon = document.getElementById('close-icon');
    
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', function() {
            const isOpen = mobileMenu.classList.toggle('active');
            menuIcon.style.display = isOpen ? 'none' : 'block';
            closeIcon.style.display = isOpen ? 'block' : 'none';
        });
    }
    
    // Close mobile menu when clicking on a link
    const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-nav-sublink');
    mobileLinks.forEach(link => {
        link.addEventListener('click', function() {
            if (mobileMenu) {
                mobileMenu.classList.remove('active');
                menuIcon.style.display = 'block';
                closeIcon.style.display = 'none';
            }
        });
    });
    
    // Highlight active nav link
    const currentPath = window.location.pathname;
    const navLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
    navLinks.forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath || (currentPath === '/' && href === 'index.html') || 
            (currentPath.endsWith(href))) {
            link.classList.add('active');
        }
    });
}

// Scroll animations
function initAnimations() {
    const animatedElements = document.querySelectorAll('[data-animate]');
    
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const delay = entry.target.dataset.delay || 0;
                    setTimeout(() => {
                        entry.target.classList.add('animate-fade-in');
                    }, delay);
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });
        
        animatedElements.forEach(el => observer.observe(el));
    } else {
        // Fallback for older browsers
        animatedElements.forEach(el => el.classList.add('animate-fade-in'));
    }
}

// Form handling
function initForms() {
    // Contact form
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleContactSubmit);
    }
    
    // Login form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLoginSubmit);
    }
    
    // Register form
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', handleRegisterSubmit);
    }
    
    // Password toggle
    const passwordToggles = document.querySelectorAll('.password-toggle');
    passwordToggles.forEach(toggle => {
        toggle.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input');
            const eyeIcon = this.querySelector('.eye-icon');
            const eyeOffIcon = this.querySelector('.eye-off-icon');
            
            if (input.type === 'password') {
                input.type = 'text';
                eyeIcon.style.display = 'none';
                eyeOffIcon.style.display = 'block';
            } else {
                input.type = 'password';
                eyeIcon.style.display = 'block';
                eyeOffIcon.style.display = 'none';
            }
        });
    });
    
    // Account type toggle
    const accountTypeBtns = document.querySelectorAll('.account-type-btn');
    accountTypeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            accountTypeBtns.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const type = this.dataset.type;
            const nameLabel = document.getElementById('name-label');
            const namePlaceholder = document.getElementById('name-input');
            
            if (nameLabel && namePlaceholder) {
                if (type === 'business') {
                    nameLabel.textContent = 'Business Name';
                    namePlaceholder.placeholder = 'Your Company Ltd';
                } else {
                    nameLabel.textContent = 'Full Name';
                    namePlaceholder.placeholder = 'Athanase Abayo';
                }
            }
        });
    });
}

// Contact form submission
async function handleContactSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = 'Sending...';
    submitBtn.disabled = true;
    
    const formData = new FormData(form);
    
    try {
        const response = await fetch('../back_end/api/contact.php', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Message Sent!', 'We\'ll get back to you within 24 hours.', 'success');
            form.reset();
        } else {
            showToast('Error', result.message || 'Something went wrong. Please try again.', 'error');
        }
    } catch (error) {
        showToast('Error', 'Network error. Please check your connection.', 'error');
    }
    
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
}

// Login form submission
async function handleLoginSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = 'Signing in...';
    submitBtn.disabled = true;
    
    const formData = new FormData(form);
    
    try {
        const response = await fetch('../back_end/api/login.php', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Welcome back!', 'You have successfully logged in.', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            showToast('Error', result.message || 'Invalid credentials. Please try again.', 'error');
        }
    } catch (error) {
        showToast('Error', 'Network error. Please check your connection.', 'error');
    }
    
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
}

// Register form submission
async function handleRegisterSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    const password = form.querySelector('#password').value;
    const confirmPassword = form.querySelector('#confirm-password').value;
    
    if (password !== confirmPassword) {
        showToast('Error', 'Passwords don\'t match. Please try again.', 'error');
        return;
    }
    
    if (password.length < 8) {
        showToast('Error', 'Password must be at least 8 characters long.', 'error');
        return;
    }
    
    submitBtn.innerHTML = 'Creating Account...';
    submitBtn.disabled = true;
    
    const formData = new FormData(form);
    const activeTypeBtn = document.querySelector('.account-type-btn.active');
    formData.append('account_type', activeTypeBtn ? activeTypeBtn.dataset.type : 'affiliate');
    
    try {
        const response = await fetch('../back_end/api/register.php', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        
        if (result.success) {
            showToast('Account created!', 'Welcome to AfriEarn. Let\'s get you started.', 'success');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1000);
        } else {
            showToast('Error', result.message || 'Registration failed. Please try again.', 'error');
        }
    } catch (error) {
        showToast('Error', 'Network error. Please check your connection.', 'error');
    }
    
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
}

// Toast notification
function showToast(title, message, type = 'info') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }
    
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
        <div class="toast-content">
            <strong>${title}</strong>
            <p>${message}</p>
        </div>
        <button class="toast-close" onclick="this.parentElement.remove()">×</button>
    `;
    
    document.body.appendChild(toast);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (toast.parentElement) {
            toast.remove();
        }
    }, 5000);
}

// Add toast styles dynamically
const toastStyles = document.createElement('style');
toastStyles.textContent = `
    .toast {
        position: fixed;
        bottom: 1.5rem;
        right: 1.5rem;
        display: flex;
        align-items: flex-start;
        gap: 1rem;
        padding: 1rem 1.5rem;
        background: var(--card);
        border: 1px solid var(--border);
        border-radius: var(--radius);
        box-shadow: var(--shadow-lg);
        z-index: 9999;
        animation: slideIn 0.3s ease;
        max-width: 24rem;
    }
    
    .toast-success {
        border-left: 4px solid var(--accent);
    }
    
    .toast-error {
        border-left: 4px solid var(--destructive);
    }
    
    .toast-content strong {
        display: block;
        margin-bottom: 0.25rem;
    }
    
    .toast-content p {
        font-size: 0.875rem;
        color: var(--muted-foreground);
        margin: 0;
    }
    
    .toast-close {
        background: none;
        border: none;
        font-size: 1.5rem;
        color: var(--muted-foreground);
        cursor: pointer;
        line-height: 1;
    }
    
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(toastStyles);
