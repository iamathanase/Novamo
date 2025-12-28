// Novamo Main Application
// PWA, Onboarding, Accessibility, Performance, and Core Features

(function() {
    'use strict';

    // =====================================================
    // PWA INSTALLATION
    // =====================================================
    
    let deferredPrompt = null;
    let installButton = null;

    // Listen for the beforeinstallprompt event
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        showInstallPromotion();
    });

    // Show install promotion UI
    function showInstallPromotion() {
        // Create install banner if it doesn't exist
        if (!document.getElementById('pwa-install-banner')) {
            const banner = document.createElement('div');
            banner.id = 'pwa-install-banner';
            banner.className = 'pwa-install-banner';
            banner.innerHTML = `
                <div class="pwa-install-content">
                    <div class="pwa-install-icon">
                        <img src="images/Novamo.png" alt="Novamo" width="48" height="48">
                    </div>
                    <div class="pwa-install-text">
                        <strong>Install Novamo</strong>
                        <span>Get the full app experience</span>
                    </div>
                    <div class="pwa-install-actions">
                        <button class="pwa-install-btn" id="pwa-install-btn">Install</button>
                        <button class="pwa-dismiss-btn" id="pwa-dismiss-btn">×</button>
                    </div>
                </div>
            `;
            document.body.appendChild(banner);

            // Add event listeners
            document.getElementById('pwa-install-btn').addEventListener('click', installPWA);
            document.getElementById('pwa-dismiss-btn').addEventListener('click', dismissInstallBanner);

            // Animate in
            setTimeout(() => banner.classList.add('show'), 100);
        }
    }

    // Install PWA
    async function installPWA() {
        if (!deferredPrompt) return;

        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        
        if (outcome === 'accepted') {
            console.log('Novamo PWA installed successfully');
            showToast('🎉 Novamo installed! Find it on your home screen.', 'success');
        }
        
        deferredPrompt = null;
        dismissInstallBanner();
    }

    // Dismiss install banner
    function dismissInstallBanner() {
        const banner = document.getElementById('pwa-install-banner');
        if (banner) {
            banner.classList.remove('show');
            setTimeout(() => banner.remove(), 300);
        }
        // Remember dismissal for 7 days
        localStorage.setItem('pwa-install-dismissed', Date.now());
    }

    // Check if app is installed
    window.addEventListener('appinstalled', () => {
        console.log('Novamo PWA was installed');
        deferredPrompt = null;
        dismissInstallBanner();
    });

    // =====================================================
    // SERVICE WORKER REGISTRATION
    // =====================================================
    
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', async () => {
            try {
                const registration = await navigator.serviceWorker.register('/sw.js');
                console.log('ServiceWorker registered:', registration.scope);
                
                // Check for updates
                registration.addEventListener('updatefound', () => {
                    const newWorker = registration.installing;
                    newWorker.addEventListener('statechange', () => {
                        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                            showUpdateNotification();
                        }
                    });
                });
            } catch (error) {
                console.log('ServiceWorker registration failed:', error);
            }
        });
    }

    // Show update notification
    function showUpdateNotification() {
        const notification = document.createElement('div');
        notification.className = 'update-notification';
        notification.innerHTML = `
            <div class="update-content">
                <span>🚀 A new version of Novamo is available!</span>
                <button onclick="window.location.reload()">Update Now</button>
            </div>
        `;
        document.body.appendChild(notification);
        setTimeout(() => notification.classList.add('show'), 100);
    }

    // =====================================================
    // TOAST NOTIFICATIONS
    // =====================================================
    
    window.showToast = function(message, type = 'info', duration = 4000) {
        const container = getToastContainer();
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        
        const icons = {
            success: '✓',
            error: '✕',
            warning: '⚠',
            info: 'ℹ'
        };
        
        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || icons.info}</span>
            <span class="toast-message">${message}</span>
            <button class="toast-close" onclick="this.parentElement.remove()">×</button>
        `;
        
        container.appendChild(toast);
        setTimeout(() => toast.classList.add('show'), 10);
        
        setTimeout(() => {
            toast.classList.remove('show');
            setTimeout(() => toast.remove(), 300);
        }, duration);
    };

    function getToastContainer() {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            document.body.appendChild(container);
        }
        return container;
    }

    // =====================================================
    // ONBOARDING TOUR
    // =====================================================
    
    const onboardingSteps = [
        {
            target: '.sidebar-link[href="dashboard-programs.html"]',
            title: 'Browse Programs',
            content: 'Discover 500+ affiliate programs from top brands worldwide.',
            position: 'right'
        },
        {
            target: '.sidebar-link[href="dashboard-links.html"]',
            title: 'Create Links',
            content: 'Generate trackable affiliate links in seconds.',
            position: 'right'
        },
        {
            target: '.sidebar-link[href="dashboard-analytics.html"]',
            title: 'Track Performance',
            content: 'Monitor clicks, conversions, and earnings in real-time.',
            position: 'right'
        },
        {
            target: '.sidebar-link[href="dashboard-wallet.html"]',
            title: 'Get Paid',
            content: 'Withdraw your earnings via multiple payment methods.',
            position: 'right'
        },
        {
            target: '.sidebar-link[href="dashboard-achievements.html"]',
            title: 'Earn Rewards',
            content: 'Complete challenges and unlock achievements for bonus XP!',
            position: 'right'
        }
    ];

    let currentStep = 0;
    let tourOverlay = null;

    window.startOnboarding = function() {
        if (localStorage.getItem('onboarding-completed')) {
            return;
        }
        currentStep = 0;
        showOnboardingStep();
    };

    function showOnboardingStep() {
        if (currentStep >= onboardingSteps.length) {
            endOnboarding();
            return;
        }

        const step = onboardingSteps[currentStep];
        const target = document.querySelector(step.target);
        
        if (!target) {
            currentStep++;
            showOnboardingStep();
            return;
        }

        // Create overlay
        if (!tourOverlay) {
            tourOverlay = document.createElement('div');
            tourOverlay.className = 'tour-overlay';
            document.body.appendChild(tourOverlay);
        }

        // Remove existing tooltip
        const existingTooltip = document.querySelector('.tour-tooltip');
        if (existingTooltip) existingTooltip.remove();

        // Highlight target
        target.classList.add('tour-highlight');

        // Create tooltip
        const tooltip = document.createElement('div');
        tooltip.className = `tour-tooltip tour-${step.position}`;
        tooltip.innerHTML = `
            <div class="tour-header">
                <span class="tour-step">${currentStep + 1}/${onboardingSteps.length}</span>
                <button class="tour-skip" onclick="endOnboarding()">Skip</button>
            </div>
            <h4 class="tour-title">${step.title}</h4>
            <p class="tour-content">${step.content}</p>
            <div class="tour-actions">
                ${currentStep > 0 ? '<button class="tour-btn tour-prev" onclick="prevOnboardingStep()">Back</button>' : ''}
                <button class="tour-btn tour-next" onclick="nextOnboardingStep()">
                    ${currentStep === onboardingSteps.length - 1 ? 'Finish' : 'Next'}
                </button>
            </div>
        `;

        document.body.appendChild(tooltip);

        // Position tooltip
        const rect = target.getBoundingClientRect();
        const tooltipRect = tooltip.getBoundingClientRect();
        
        if (step.position === 'right') {
            tooltip.style.left = `${rect.right + 15}px`;
            tooltip.style.top = `${rect.top + (rect.height / 2) - (tooltipRect.height / 2)}px`;
        } else if (step.position === 'bottom') {
            tooltip.style.left = `${rect.left + (rect.width / 2) - (tooltipRect.width / 2)}px`;
            tooltip.style.top = `${rect.bottom + 15}px`;
        }

        setTimeout(() => tooltip.classList.add('show'), 10);
    }

    window.nextOnboardingStep = function() {
        const step = onboardingSteps[currentStep];
        const target = document.querySelector(step.target);
        if (target) target.classList.remove('tour-highlight');
        
        currentStep++;
        showOnboardingStep();
    };

    window.prevOnboardingStep = function() {
        const step = onboardingSteps[currentStep];
        const target = document.querySelector(step.target);
        if (target) target.classList.remove('tour-highlight');
        
        currentStep--;
        showOnboardingStep();
    };

    window.endOnboarding = function() {
        // Clean up
        document.querySelectorAll('.tour-highlight').forEach(el => el.classList.remove('tour-highlight'));
        const tooltip = document.querySelector('.tour-tooltip');
        if (tooltip) tooltip.remove();
        if (tourOverlay) {
            tourOverlay.remove();
            tourOverlay = null;
        }
        
        localStorage.setItem('onboarding-completed', 'true');
        showToast('🎉 You\'re all set! Start exploring Novamo.', 'success');
    };


    // =====================================================
    // KEYBOARD SHORTCUTS
    // =====================================================
    
    const shortcuts = {
        'g+d': { action: () => navigate('dashboard.html'), description: 'Go to Dashboard' },
        'g+p': { action: () => navigate('dashboard-programs.html'), description: 'Go to Programs' },
        'g+l': { action: () => navigate('dashboard-links.html'), description: 'Go to Links' },
        'g+a': { action: () => navigate('dashboard-analytics.html'), description: 'Go to Analytics' },
        'g+w': { action: () => navigate('dashboard-wallet.html'), description: 'Go to Wallet' },
        'g+s': { action: () => navigate('dashboard-settings.html'), description: 'Go to Settings' },
        '/': { action: () => focusSearch(), description: 'Focus search' },
        'Escape': { action: () => closeModals(), description: 'Close modals' },
        '?': { action: () => showShortcutsHelp(), description: 'Show shortcuts' },
        't': { action: () => window.toggleTheme && window.toggleTheme(), description: 'Toggle theme' }
    };

    let keySequence = '';
    let keyTimeout = null;

    document.addEventListener('keydown', (e) => {
        // Ignore if typing in input
        if (e.target.matches('input, textarea, select')) return;
        
        const key = e.key.toLowerCase();
        
        // Handle single key shortcuts
        if (shortcuts[key]) {
            e.preventDefault();
            shortcuts[key].action();
            return;
        }
        
        // Handle key sequences (g+d, g+p, etc.)
        clearTimeout(keyTimeout);
        keySequence += key + '+';
        
        keyTimeout = setTimeout(() => {
            keySequence = '';
        }, 500);
        
        const sequence = keySequence.slice(0, -1);
        if (shortcuts[sequence]) {
            e.preventDefault();
            shortcuts[sequence].action();
            keySequence = '';
        }
    });

    function navigate(url) {
        window.location.href = url;
    }

    function focusSearch() {
        const search = document.querySelector('.dashboard-search input, .admin-search input');
        if (search) search.focus();
    }

    function closeModals() {
        document.querySelectorAll('.modal, .notification-dropdown.active, .admin-notification-dropdown.active').forEach(el => {
            el.classList.remove('active');
            if (el.classList.contains('modal')) el.style.display = 'none';
        });
    }

    function showShortcutsHelp() {
        const existing = document.getElementById('shortcuts-modal');
        if (existing) {
            existing.remove();
            return;
        }

        const modal = document.createElement('div');
        modal.id = 'shortcuts-modal';
        modal.className = 'shortcuts-modal';
        modal.innerHTML = `
            <div class="shortcuts-content">
                <div class="shortcuts-header">
                    <h3>⌨️ Keyboard Shortcuts</h3>
                    <button class="shortcuts-close" onclick="this.closest('.shortcuts-modal').remove()">×</button>
                </div>
                <div class="shortcuts-list">
                    <div class="shortcuts-section">
                        <h4>Navigation</h4>
                        <div class="shortcut-item"><kbd>G</kbd> <kbd>D</kbd> <span>Dashboard</span></div>
                        <div class="shortcut-item"><kbd>G</kbd> <kbd>P</kbd> <span>Programs</span></div>
                        <div class="shortcut-item"><kbd>G</kbd> <kbd>L</kbd> <span>Links</span></div>
                        <div class="shortcut-item"><kbd>G</kbd> <kbd>A</kbd> <span>Analytics</span></div>
                        <div class="shortcut-item"><kbd>G</kbd> <kbd>W</kbd> <span>Wallet</span></div>
                        <div class="shortcut-item"><kbd>G</kbd> <kbd>S</kbd> <span>Settings</span></div>
                    </div>
                    <div class="shortcuts-section">
                        <h4>Actions</h4>
                        <div class="shortcut-item"><kbd>/</kbd> <span>Focus search</span></div>
                        <div class="shortcut-item"><kbd>T</kbd> <span>Toggle theme</span></div>
                        <div class="shortcut-item"><kbd>Esc</kbd> <span>Close modals</span></div>
                        <div class="shortcut-item"><kbd>?</kbd> <span>Show shortcuts</span></div>
                    </div>
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        setTimeout(() => modal.classList.add('show'), 10);
        
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });
    }

    // =====================================================
    // ACCESSIBILITY ENHANCEMENTS
    // =====================================================
    
    // Skip to main content link
    function addSkipLink() {
        if (document.querySelector('.skip-link')) return;
        
        const skipLink = document.createElement('a');
        skipLink.href = '#main-content';
        skipLink.className = 'skip-link';
        skipLink.textContent = 'Skip to main content';
        document.body.insertBefore(skipLink, document.body.firstChild);
        
        // Add id to main content
        const main = document.querySelector('main, .dashboard-main, .admin-main');
        if (main && !main.id) main.id = 'main-content';
    }

    // Focus trap for modals
    window.trapFocus = function(element) {
        const focusableElements = element.querySelectorAll(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        );
        const firstFocusable = focusableElements[0];
        const lastFocusable = focusableElements[focusableElements.length - 1];

        element.addEventListener('keydown', (e) => {
            if (e.key !== 'Tab') return;

            if (e.shiftKey) {
                if (document.activeElement === firstFocusable) {
                    lastFocusable.focus();
                    e.preventDefault();
                }
            } else {
                if (document.activeElement === lastFocusable) {
                    firstFocusable.focus();
                    e.preventDefault();
                }
            }
        });
    };

    // Announce to screen readers
    window.announce = function(message, priority = 'polite') {
        let announcer = document.getElementById('sr-announcer');
        if (!announcer) {
            announcer = document.createElement('div');
            announcer.id = 'sr-announcer';
            announcer.setAttribute('aria-live', priority);
            announcer.setAttribute('aria-atomic', 'true');
            announcer.className = 'sr-only';
            document.body.appendChild(announcer);
        }
        announcer.textContent = message;
    };

    // =====================================================
    // PERFORMANCE OPTIMIZATIONS
    // =====================================================
    
    // Lazy load images
    function lazyLoadImages() {
        if ('IntersectionObserver' in window) {
            const imageObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) {
                            img.src = img.dataset.src;
                            img.removeAttribute('data-src');
                        }
                        imageObserver.unobserve(img);
                    }
                });
            });

            document.querySelectorAll('img[data-src]').forEach(img => {
                imageObserver.observe(img);
            });
        }
    }

    // Debounce function
    window.debounce = function(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    };

    // Throttle function
    window.throttle = function(func, limit) {
        let inThrottle;
        return function(...args) {
            if (!inThrottle) {
                func.apply(this, args);
                inThrottle = true;
                setTimeout(() => inThrottle = false, limit);
            }
        };
    };

    // Prefetch links on hover
    function prefetchOnHover() {
        const prefetched = new Set();
        
        document.addEventListener('mouseover', (e) => {
            const link = e.target.closest('a[href]');
            if (!link) return;
            
            const href = link.getAttribute('href');
            if (!href || href.startsWith('#') || href.startsWith('http') || prefetched.has(href)) return;
            
            const prefetchLink = document.createElement('link');
            prefetchLink.rel = 'prefetch';
            prefetchLink.href = href;
            document.head.appendChild(prefetchLink);
            prefetched.add(href);
        });
    }

    // =====================================================
    // ONLINE/OFFLINE STATUS
    // =====================================================
    
    function handleOnlineStatus() {
        const updateStatus = () => {
            if (navigator.onLine) {
                document.body.classList.remove('offline');
                const offlineBanner = document.getElementById('offline-banner');
                if (offlineBanner) offlineBanner.remove();
            } else {
                document.body.classList.add('offline');
                showOfflineBanner();
            }
        };

        window.addEventListener('online', () => {
            updateStatus();
            showToast('✓ You\'re back online!', 'success');
        });

        window.addEventListener('offline', () => {
            updateStatus();
            showToast('⚠ You\'re offline. Some features may be limited.', 'warning');
        });

        updateStatus();
    }

    function showOfflineBanner() {
        if (document.getElementById('offline-banner')) return;
        
        const banner = document.createElement('div');
        banner.id = 'offline-banner';
        banner.className = 'offline-banner';
        banner.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <line x1="1" x2="23" y1="1" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.58 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" x2="12.01" y1="20" y2="20"/>
            </svg>
            <span>You're offline</span>
        `;
        document.body.insertBefore(banner, document.body.firstChild);
    }


    // =====================================================
    // COPY TO CLIPBOARD
    // =====================================================
    
    window.copyToClipboard = async function(text, successMessage = 'Copied to clipboard!') {
        try {
            await navigator.clipboard.writeText(text);
            showToast(successMessage, 'success');
            return true;
        } catch (err) {
            // Fallback for older browsers
            const textarea = document.createElement('textarea');
            textarea.value = text;
            textarea.style.position = 'fixed';
            textarea.style.opacity = '0';
            document.body.appendChild(textarea);
            textarea.select();
            try {
                document.execCommand('copy');
                showToast(successMessage, 'success');
                return true;
            } catch (e) {
                showToast('Failed to copy', 'error');
                return false;
            } finally {
                document.body.removeChild(textarea);
            }
        }
    };

    // =====================================================
    // SHARE API
    // =====================================================
    
    window.shareContent = async function(data) {
        if (navigator.share) {
            try {
                await navigator.share(data);
                return true;
            } catch (err) {
                if (err.name !== 'AbortError') {
                    console.error('Share failed:', err);
                }
                return false;
            }
        } else {
            // Fallback: copy link
            if (data.url) {
                return copyToClipboard(data.url, 'Link copied! Share it anywhere.');
            }
            return false;
        }
    };

    // =====================================================
    // LOCAL STORAGE HELPERS
    // =====================================================
    
    window.storage = {
        set: function(key, value, expiryDays = null) {
            const item = {
                value: value,
                timestamp: Date.now()
            };
            if (expiryDays) {
                item.expiry = Date.now() + (expiryDays * 24 * 60 * 60 * 1000);
            }
            localStorage.setItem(`novamo_${key}`, JSON.stringify(item));
        },
        
        get: function(key, defaultValue = null) {
            const itemStr = localStorage.getItem(`novamo_${key}`);
            if (!itemStr) return defaultValue;
            
            try {
                const item = JSON.parse(itemStr);
                if (item.expiry && Date.now() > item.expiry) {
                    localStorage.removeItem(`novamo_${key}`);
                    return defaultValue;
                }
                return item.value;
            } catch (e) {
                return defaultValue;
            }
        },
        
        remove: function(key) {
            localStorage.removeItem(`novamo_${key}`);
        },
        
        clear: function() {
            Object.keys(localStorage)
                .filter(key => key.startsWith('novamo_'))
                .forEach(key => localStorage.removeItem(key));
        }
    };

    // =====================================================
    // FORM VALIDATION HELPERS
    // =====================================================
    
    window.validateForm = function(form) {
        const inputs = form.querySelectorAll('input[required], select[required], textarea[required]');
        let isValid = true;
        
        inputs.forEach(input => {
            const error = validateInput(input);
            if (error) {
                showInputError(input, error);
                isValid = false;
            } else {
                clearInputError(input);
            }
        });
        
        return isValid;
    };

    function validateInput(input) {
        const value = input.value.trim();
        const type = input.type;
        
        if (input.required && !value) {
            return 'This field is required';
        }
        
        if (type === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (!emailRegex.test(value)) {
                return 'Please enter a valid email address';
            }
        }
        
        if (type === 'password' && value) {
            if (value.length < 8) {
                return 'Password must be at least 8 characters';
            }
        }
        
        if (input.minLength && value.length < input.minLength) {
            return `Minimum ${input.minLength} characters required`;
        }
        
        if (input.pattern && value) {
            const regex = new RegExp(input.pattern);
            if (!regex.test(value)) {
                return input.title || 'Please match the required format';
            }
        }
        
        return null;
    }

    function showInputError(input, message) {
        input.classList.add('input-error');
        
        let errorEl = input.parentElement.querySelector('.input-error-message');
        if (!errorEl) {
            errorEl = document.createElement('span');
            errorEl.className = 'input-error-message';
            input.parentElement.appendChild(errorEl);
        }
        errorEl.textContent = message;
    }

    function clearInputError(input) {
        input.classList.remove('input-error');
        const errorEl = input.parentElement.querySelector('.input-error-message');
        if (errorEl) errorEl.remove();
    }

    // =====================================================
    // LOADING STATES
    // =====================================================
    
    window.setLoading = function(element, loading = true) {
        if (loading) {
            element.classList.add('loading');
            element.disabled = true;
            element.dataset.originalText = element.textContent;
            element.innerHTML = '<span class="spinner"></span> Loading...';
        } else {
            element.classList.remove('loading');
            element.disabled = false;
            element.textContent = element.dataset.originalText || 'Submit';
        }
    };

    // =====================================================
    // SMOOTH SCROLL
    // =====================================================
    
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#') return;
            
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // =====================================================
    // ANIMATION ON SCROLL
    // =====================================================
    
    function animateOnScroll() {
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('animate-in');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });

            document.querySelectorAll('.animate-on-scroll').forEach(el => {
                observer.observe(el);
            });
        }
    }

    // =====================================================
    // CONFETTI CELEBRATION
    // =====================================================
    
    window.celebrate = function() {
        const colors = ['#8b5cf6', '#22c55e', '#f59e0b', '#3b82f6', '#ef4444'];
        const confettiCount = 100;
        
        for (let i = 0; i < confettiCount; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.animationDelay = Math.random() * 2 + 's';
            confetti.style.animationDuration = (Math.random() * 2 + 2) + 's';
            document.body.appendChild(confetti);
            
            setTimeout(() => confetti.remove(), 4000);
        }
    };

    // =====================================================
    // INITIALIZE
    // =====================================================
    
    function init() {
        addSkipLink();
        lazyLoadImages();
        prefetchOnHover();
        handleOnlineStatus();
        animateOnScroll();
        
        // Start onboarding for new users on dashboard
        if (window.location.pathname.includes('dashboard.html') && !window.location.pathname.includes('admin')) {
            const isNewUser = !localStorage.getItem('onboarding-completed');
            const hasVisited = localStorage.getItem('has-visited-dashboard');
            
            if (isNewUser && !hasVisited) {
                localStorage.setItem('has-visited-dashboard', 'true');
                setTimeout(() => startOnboarding(), 1000);
            }
        }
        
        // Add real-time clock update
        updateClock();
        setInterval(updateClock, 1000);
        
        console.log('🚀 Novamo App initialized');
    }

    function updateClock() {
        const clockElements = document.querySelectorAll('.real-time-clock');
        const now = new Date();
        const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
        clockElements.forEach(el => el.textContent = timeStr);
    }

    // Run on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

})();
