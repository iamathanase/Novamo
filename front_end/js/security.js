/**
 * Novamo Security Features
 * 2FA, CSRF Protection, Input Sanitization, Rate Limiting
 */

(function() {
    'use strict';

    // =====================================================
    // CSRF PROTECTION
    // =====================================================

    const csrf = {
        tokenName: 'novamo_csrf_token',
        headerName: 'X-CSRF-Token',

        // Generate CSRF token
        generateToken() {
            const array = new Uint8Array(32);
            crypto.getRandomValues(array);
            return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
        },

        // Get or create token
        getToken() {
            let token = sessionStorage.getItem(this.tokenName);
            if (!token) {
                token = this.generateToken();
                sessionStorage.setItem(this.tokenName, token);
            }
            return token;
        },

        // Refresh token
        refreshToken() {
            const token = this.generateToken();
            sessionStorage.setItem(this.tokenName, token);
            return token;
        },

        // Add token to request headers
        addToHeaders(headers = {}) {
            headers[this.headerName] = this.getToken();
            return headers;
        },

        // Add hidden input to form
        addToForm(form) {
            let input = form.querySelector(`input[name="${this.tokenName}"]`);
            if (!input) {
                input = document.createElement('input');
                input.type = 'hidden';
                input.name = this.tokenName;
                form.appendChild(input);
            }
            input.value = this.getToken();
        },

        // Initialize - add to all forms
        init() {
            document.querySelectorAll('form').forEach(form => {
                this.addToForm(form);
            });

            // Watch for new forms
            const observer = new MutationObserver(mutations => {
                mutations.forEach(mutation => {
                    mutation.addedNodes.forEach(node => {
                        if (node.nodeName === 'FORM') {
                            this.addToForm(node);
                        }
                        if (node.querySelectorAll) {
                            node.querySelectorAll('form').forEach(form => {
                                this.addToForm(form);
                            });
                        }
                    });
                });
            });

            observer.observe(document.body, { childList: true, subtree: true });
        }
    };

    // =====================================================
    // TWO-FACTOR AUTHENTICATION
    // =====================================================

    const twoFactorAuth = {
        // Check if 2FA is enabled
        isEnabled() {
            const user = JSON.parse(localStorage.getItem('novamo_user') || '{}');
            return user.twoFactorEnabled || false;
        },

        // Generate QR code URL for authenticator app
        getQRCodeUrl(secret, email) {
            const issuer = encodeURIComponent('Novamo');
            const account = encodeURIComponent(email);
            return `otpauth://totp/${issuer}:${account}?secret=${secret}&issuer=${issuer}`;
        },

        // Verify TOTP code
        async verifyCode(code) {
            try {
                const response = await fetch('https://novamo.wuaze.com/api/auth.php?action=verify_2fa', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        ...csrf.addToHeaders()
                    },
                    body: JSON.stringify({ code })
                });
                return await response.json();
            } catch (error) {
                return { success: false, message: 'Verification failed' };
            }
        },

        // Enable 2FA
        async enable() {
            try {
                const response = await fetch('https://novamo.wuaze.com/api/auth.php?action=enable_2fa', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('novamo_token')}`,
                        ...csrf.addToHeaders()
                    }
                });
                return await response.json();
            } catch (error) {
                return { success: false, message: 'Failed to enable 2FA' };
            }
        },

        // Disable 2FA
        async disable(code) {
            try {
                const response = await fetch('https://novamo.wuaze.com/api/auth.php?action=disable_2fa', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${localStorage.getItem('novamo_token')}`,
                        ...csrf.addToHeaders()
                    },
                    body: JSON.stringify({ code })
                });
                return await response.json();
            } catch (error) {
                return { success: false, message: 'Failed to disable 2FA' };
            }
        },

        // Create 2FA verification modal
        showVerificationModal(onSuccess, onCancel) {
            const modal = document.createElement('div');
            modal.className = 'modal twofa-modal';
            modal.innerHTML = `
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>🔐 Two-Factor Authentication</h3>
                        <button class="modal-close" onclick="this.closest('.modal').remove()">×</button>
                    </div>
                    <div class="modal-body">
                        <p>Enter the 6-digit code from your authenticator app:</p>
                        <div class="twofa-input-group">
                            <input type="text" class="twofa-input" maxlength="1" pattern="[0-9]" inputmode="numeric" autofocus>
                            <input type="text" class="twofa-input" maxlength="1" pattern="[0-9]" inputmode="numeric">
                            <input type="text" class="twofa-input" maxlength="1" pattern="[0-9]" inputmode="numeric">
                            <input type="text" class="twofa-input" maxlength="1" pattern="[0-9]" inputmode="numeric">
                            <input type="text" class="twofa-input" maxlength="1" pattern="[0-9]" inputmode="numeric">
                            <input type="text" class="twofa-input" maxlength="1" pattern="[0-9]" inputmode="numeric">
                        </div>
                        <p class="twofa-error" style="display: none; color: var(--destructive);"></p>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-outline twofa-cancel">Cancel</button>
                        <button class="btn btn-primary twofa-verify">Verify</button>
                    </div>
                </div>
            `;

            document.body.appendChild(modal);

            // Handle input navigation
            const inputs = modal.querySelectorAll('.twofa-input');
            inputs.forEach((input, index) => {
                input.addEventListener('input', (e) => {
                    if (e.target.value && index < inputs.length - 1) {
                        inputs[index + 1].focus();
                    }
                });

                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Backspace' && !e.target.value && index > 0) {
                        inputs[index - 1].focus();
                    }
                });

                input.addEventListener('paste', (e) => {
                    e.preventDefault();
                    const paste = (e.clipboardData || window.clipboardData).getData('text');
                    const digits = paste.replace(/\D/g, '').slice(0, 6);
                    digits.split('').forEach((digit, i) => {
                        if (inputs[i]) inputs[i].value = digit;
                    });
                    if (digits.length === 6) {
                        verifyCode();
                    }
                });
            });

            // Get code from inputs
            const getCode = () => Array.from(inputs).map(i => i.value).join('');

            // Verify code
            const verifyCode = async () => {
                const code = getCode();
                if (code.length !== 6) {
                    modal.querySelector('.twofa-error').textContent = 'Please enter all 6 digits';
                    modal.querySelector('.twofa-error').style.display = 'block';
                    return;
                }

                const verifyBtn = modal.querySelector('.twofa-verify');
                verifyBtn.disabled = true;
                verifyBtn.textContent = 'Verifying...';

                const result = await this.verifyCode(code);
                
                if (result.success) {
                    modal.remove();
                    if (onSuccess) onSuccess(result);
                } else {
                    modal.querySelector('.twofa-error').textContent = result.message || 'Invalid code';
                    modal.querySelector('.twofa-error').style.display = 'block';
                    inputs.forEach(i => i.value = '');
                    inputs[0].focus();
                    verifyBtn.disabled = false;
                    verifyBtn.textContent = 'Verify';
                }
            };

            modal.querySelector('.twofa-verify').addEventListener('click', verifyCode);
            modal.querySelector('.twofa-cancel').addEventListener('click', () => {
                modal.remove();
                if (onCancel) onCancel();
            });

            // Auto-verify when all digits entered
            inputs[inputs.length - 1].addEventListener('input', () => {
                if (getCode().length === 6) {
                    verifyCode();
                }
            });
        }
    };

    // =====================================================
    // INPUT SANITIZATION
    // =====================================================

    const sanitize = {
        // Escape HTML
        html(str) {
            const div = document.createElement('div');
            div.textContent = str;
            return div.innerHTML;
        },

        // Strip HTML tags
        stripTags(str) {
            const div = document.createElement('div');
            div.innerHTML = str;
            return div.textContent || div.innerText || '';
        },

        // Sanitize for SQL (client-side, server should also validate)
        sql(str) {
            return str.replace(/['";\\]/g, '');
        },

        // Sanitize URL
        url(str) {
            try {
                const url = new URL(str);
                // Only allow http and https
                if (!['http:', 'https:'].includes(url.protocol)) {
                    return '';
                }
                return url.href;
            } catch {
                return '';
            }
        },

        // Sanitize email
        email(str) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            return emailRegex.test(str) ? str.toLowerCase().trim() : '';
        },

        // Sanitize phone number
        phone(str) {
            return str.replace(/[^\d+\-\s()]/g, '');
        },

        // Sanitize filename
        filename(str) {
            return str.replace(/[^a-zA-Z0-9._-]/g, '_');
        },

        // General sanitization
        input(str, type = 'text') {
            str = String(str).trim();
            
            switch (type) {
                case 'email':
                    return this.email(str);
                case 'url':
                    return this.url(str);
                case 'phone':
                    return this.phone(str);
                case 'number':
                    return str.replace(/[^\d.-]/g, '');
                case 'alphanumeric':
                    return str.replace(/[^a-zA-Z0-9]/g, '');
                case 'html':
                    return this.html(str);
                default:
                    return this.html(str);
            }
        }
    };

    // =====================================================
    // RATE LIMITING (Client-side)
    // =====================================================

    const rateLimiter = {
        limits: new Map(),

        // Check if action is allowed
        check(action, maxAttempts = 5, windowMs = 60000) {
            const now = Date.now();
            const key = action;
            
            if (!this.limits.has(key)) {
                this.limits.set(key, { attempts: [], blocked: false, blockedUntil: 0 });
            }

            const limit = this.limits.get(key);

            // Check if blocked
            if (limit.blocked && now < limit.blockedUntil) {
                const remainingMs = limit.blockedUntil - now;
                return {
                    allowed: false,
                    remainingMs,
                    message: `Too many attempts. Try again in ${Math.ceil(remainingMs / 1000)} seconds.`
                };
            }

            // Reset if block expired
            if (limit.blocked && now >= limit.blockedUntil) {
                limit.blocked = false;
                limit.attempts = [];
            }

            // Remove old attempts
            limit.attempts = limit.attempts.filter(time => now - time < windowMs);

            // Check limit
            if (limit.attempts.length >= maxAttempts) {
                limit.blocked = true;
                limit.blockedUntil = now + windowMs;
                return {
                    allowed: false,
                    remainingMs: windowMs,
                    message: `Too many attempts. Try again in ${Math.ceil(windowMs / 1000)} seconds.`
                };
            }

            // Record attempt
            limit.attempts.push(now);

            return {
                allowed: true,
                remaining: maxAttempts - limit.attempts.length
            };
        },

        // Reset limit for action
        reset(action) {
            this.limits.delete(action);
        }
    };

    // =====================================================
    // PASSWORD STRENGTH
    // =====================================================

    const passwordStrength = {
        // Check password strength
        check(password) {
            let score = 0;
            const feedback = [];

            if (password.length >= 8) score++;
            else feedback.push('At least 8 characters');

            if (password.length >= 12) score++;

            if (/[a-z]/.test(password)) score++;
            else feedback.push('Add lowercase letters');

            if (/[A-Z]/.test(password)) score++;
            else feedback.push('Add uppercase letters');

            if (/[0-9]/.test(password)) score++;
            else feedback.push('Add numbers');

            if (/[^a-zA-Z0-9]/.test(password)) score++;
            else feedback.push('Add special characters');

            // Check for common patterns
            const commonPatterns = ['password', '123456', 'qwerty', 'abc123'];
            if (commonPatterns.some(p => password.toLowerCase().includes(p))) {
                score = Math.max(0, score - 2);
                feedback.push('Avoid common patterns');
            }

            const levels = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong', 'Very Strong'];
            const colors = ['#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#10b981'];

            return {
                score,
                maxScore: 6,
                level: levels[Math.min(score, 5)],
                color: colors[Math.min(score, 5)],
                feedback,
                isStrong: score >= 4
            };
        },

        // Create strength indicator
        createIndicator(inputSelector) {
            const input = document.querySelector(inputSelector);
            if (!input) return;

            const indicator = document.createElement('div');
            indicator.className = 'password-strength';
            indicator.innerHTML = `
                <div class="strength-bar">
                    <div class="strength-fill"></div>
                </div>
                <span class="strength-text"></span>
            `;
            input.parentElement.appendChild(indicator);

            input.addEventListener('input', () => {
                const result = this.check(input.value);
                const fill = indicator.querySelector('.strength-fill');
                const text = indicator.querySelector('.strength-text');
                
                fill.style.width = `${(result.score / result.maxScore) * 100}%`;
                fill.style.backgroundColor = result.color;
                text.textContent = result.level;
                text.style.color = result.color;
            });
        }
    };

    // =====================================================
    // SESSION MANAGEMENT
    // =====================================================

    const session = {
        // Check session validity
        isValid() {
            const token = localStorage.getItem('novamo_token');
            const expiry = localStorage.getItem('novamo_token_expiry');
            
            if (!token) return false;
            if (expiry && Date.now() > parseInt(expiry)) {
                this.clear();
                return false;
            }
            return true;
        },

        // Extend session
        extend(minutes = 30) {
            const expiry = Date.now() + (minutes * 60 * 1000);
            localStorage.setItem('novamo_token_expiry', expiry);
        },

        // Clear session
        clear() {
            localStorage.removeItem('novamo_token');
            localStorage.removeItem('novamo_token_expiry');
            localStorage.removeItem('novamo_user');
            sessionStorage.clear();
        },

        // Auto-logout on inactivity
        initAutoLogout(timeoutMinutes = 30) {
            let timeout;
            
            const resetTimer = () => {
                clearTimeout(timeout);
                timeout = setTimeout(() => {
                    if (window.showToast) {
                        showToast('Session expired. Please log in again.', 'warning');
                    }
                    this.clear();
                    window.location.href = '/login.html';
                }, timeoutMinutes * 60 * 1000);
            };

            ['mousemove', 'keydown', 'scroll', 'click'].forEach(event => {
                document.addEventListener(event, resetTimer, { passive: true });
            });

            resetTimer();
        }
    };

    // =====================================================
    // INITIALIZE
    // =====================================================

    function init() {
        csrf.init();
        
        // Initialize auto-logout for authenticated pages
        if (session.isValid() && window.location.pathname.includes('dashboard')) {
            session.initAutoLogout(30);
        }

        // Add password strength indicators
        document.querySelectorAll('input[type="password"][data-strength]').forEach(input => {
            passwordStrength.createIndicator(`#${input.id}`);
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Export to window
    window.csrf = csrf;
    window.twoFactorAuth = twoFactorAuth;
    window.sanitize = sanitize;
    window.rateLimiter = rateLimiter;
    window.passwordStrength = passwordStrength;
    window.session = session;

})();
