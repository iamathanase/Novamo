/**
 * Novamo Biometric Authentication
 * Fingerprint, Face ID, and WebAuthn support
 */

(function() {
    'use strict';

    class BiometricAuth {
        constructor() {
            this.isSupported = false;
            this.isRegistered = false;
            this.credentialId = null;
        }

        // Check WebAuthn support
        async checkSupport() {
            if (!window.PublicKeyCredential) {
                console.log('WebAuthn not supported');
                return false;
            }

            try {
                // Check for platform authenticator (fingerprint/face)
                this.isSupported = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
                console.log('Biometric auth supported:', this.isSupported);
                return this.isSupported;
            } catch (error) {
                console.log('Error checking biometric support:', error);
                return false;
            }
        }

        // Initialize
        async init() {
            await this.checkSupport();
            
            // Check if user has registered biometric
            this.credentialId = localStorage.getItem('novamo_biometric_credential');
            this.isRegistered = !!this.credentialId;

            // Add biometric option to login if supported
            if (this.isSupported) {
                this.addBiometricUI();
            }

            return this.isSupported;
        }

        // Add biometric UI to login page
        addBiometricUI() {
            // Only on login page
            if (!window.location.pathname.includes('login')) return;

            const loginForm = document.querySelector('.auth-form, .login-form, form');
            if (!loginForm) return;

            // Check if already added
            if (document.getElementById('biometric-login-btn')) return;

            const biometricSection = document.createElement('div');
            biometricSection.className = 'biometric-section';
            biometricSection.innerHTML = `
                <div class="auth-divider">
                    <span>or</span>
                </div>
                <button type="button" id="biometric-login-btn" class="biometric-btn">
                    <svg class="biometric-icon fingerprint" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M2 12C2 6.5 6.5 2 12 2a10 10 0 0 1 8 4"/>
                        <path d="M5 19.5C5.5 18 6 15 6 12c0-.7.12-1.37.34-2"/>
                        <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/>
                        <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/>
                        <path d="M8.65 22c.21-.66.45-1.32.57-2"/>
                        <path d="M14 13.12c0 2.38 0 6.38-1 8.88"/>
                        <path d="M2 16h.01"/>
                        <path d="M21.8 16c.2-2 .131-5.354 0-6"/>
                        <path d="M9 6.8a6 6 0 0 1 9 5.2c0 .47 0 1.17-.02 2"/>
                    </svg>
                    <svg class="biometric-icon faceid" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M7 3H5a2 2 0 0 0-2 2v2"/>
                        <path d="M17 3h2a2 2 0 0 1 2 2v2"/>
                        <path d="M7 21H5a2 2 0 0 1-2-2v-2"/>
                        <path d="M17 21h2a2 2 0 0 0 2-2v-2"/>
                        <circle cx="9" cy="9" r="1"/>
                        <circle cx="15" cy="9" r="1"/>
                        <path d="M9 15c.83 1 1.83 1.5 3 1.5s2.17-.5 3-1.5"/>
                    </svg>
                    <span>Sign in with Biometrics</span>
                </button>
                ${!this.isRegistered ? `
                <p class="biometric-hint">
                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="12" cy="12" r="10"/>
                        <path d="M12 16v-4"/>
                        <path d="M12 8h.01"/>
                    </svg>
                    Sign in first to enable biometric login
                </p>
                ` : ''}
            `;

            loginForm.appendChild(biometricSection);

            // Add event listener
            document.getElementById('biometric-login-btn').addEventListener('click', () => {
                this.authenticate();
            });
        }

        // Register biometric credential
        async register(userId, username) {
            if (!this.isSupported) {
                if (window.showToast) {
                    window.showToast('Biometric authentication not supported on this device', 'error');
                }
                return false;
            }

            try {
                // Generate challenge
                const challenge = new Uint8Array(32);
                crypto.getRandomValues(challenge);

                const publicKeyCredentialCreationOptions = {
                    challenge: challenge,
                    rp: {
                        name: "Novamo",
                        id: window.location.hostname || 'localhost'
                    },
                    user: {
                        id: Uint8Array.from(userId, c => c.charCodeAt(0)),
                        name: username,
                        displayName: username
                    },
                    pubKeyCredParams: [
                        { alg: -7, type: "public-key" },   // ES256
                        { alg: -257, type: "public-key" } // RS256
                    ],
                    authenticatorSelection: {
                        authenticatorAttachment: "platform",
                        userVerification: "required",
                        residentKey: "preferred"
                    },
                    timeout: 60000,
                    attestation: "none"
                };

                // Show biometric prompt
                this.showBiometricModal('register');

                const credential = await navigator.credentials.create({
                    publicKey: publicKeyCredentialCreationOptions
                });

                this.hideBiometricModal();

                if (credential) {
                    // Store credential ID
                    const credentialId = btoa(String.fromCharCode(...new Uint8Array(credential.rawId)));
                    localStorage.setItem('novamo_biometric_credential', credentialId);
                    localStorage.setItem('novamo_biometric_user', username);
                    
                    this.credentialId = credentialId;
                    this.isRegistered = true;

                    // Play success sound
                    if (window.NovamoSounds) {
                        window.NovamoSounds.success();
                    }

                    if (window.showToast) {
                        window.showToast('Biometric authentication enabled! 🔐', 'success');
                    }

                    return true;
                }
            } catch (error) {
                this.hideBiometricModal();
                console.error('Biometric registration error:', error);
                
                if (error.name === 'NotAllowedError') {
                    if (window.showToast) {
                        window.showToast('Biometric registration cancelled', 'info');
                    }
                } else {
                    if (window.showToast) {
                        window.showToast('Failed to register biometric', 'error');
                    }
                }
                return false;
            }
        }

        // Authenticate with biometric
        async authenticate() {
            if (!this.isSupported) {
                if (window.showToast) {
                    window.showToast('Biometric authentication not supported', 'error');
                }
                return false;
            }

            if (!this.isRegistered) {
                if (window.showToast) {
                    window.showToast('Please sign in first to enable biometric login', 'info');
                }
                return false;
            }

            try {
                // Generate challenge
                const challenge = new Uint8Array(32);
                crypto.getRandomValues(challenge);

                const publicKeyCredentialRequestOptions = {
                    challenge: challenge,
                    timeout: 60000,
                    userVerification: "required",
                    rpId: window.location.hostname || 'localhost'
                };

                // Show biometric prompt
                this.showBiometricModal('authenticate');

                // Haptic feedback
                if (window.Haptics) {
                    window.Haptics.light();
                }

                const assertion = await navigator.credentials.get({
                    publicKey: publicKeyCredentialRequestOptions
                });

                this.hideBiometricModal();

                if (assertion) {
                    // Biometric verified - log user in
                    const username = localStorage.getItem('novamo_biometric_user');
                    
                    // Play success sound
                    if (window.NovamoSounds) {
                        window.NovamoSounds.success();
                    }

                    // Haptic success
                    if (window.Haptics) {
                        window.Haptics.success();
                    }

                    if (window.showToast) {
                        window.showToast(`Welcome back! 👋`, 'success');
                    }

                    // Simulate login
                    localStorage.setItem('novamo_user', JSON.stringify({
                        name: username || 'Athanase Abayo',
                        email: localStorage.getItem('novamo_user_email') || 'athanase.abayo@gmail.com',
                        isAdmin: true
                    }));

                    // Redirect to dashboard
                    setTimeout(() => {
                        window.location.href = 'dashboard.html';
                    }, 500);

                    return true;
                }
            } catch (error) {
                this.hideBiometricModal();
                console.error('Biometric authentication error:', error);
                
                if (error.name === 'NotAllowedError') {
                    if (window.showToast) {
                        window.showToast('Biometric authentication cancelled', 'info');
                    }
                } else {
                    if (window.showToast) {
                        window.showToast('Biometric authentication failed', 'error');
                    }
                }
                return false;
            }
        }

        // Show biometric modal
        showBiometricModal(mode = 'authenticate') {
            // Remove existing modal
            this.hideBiometricModal();

            const modal = document.createElement('div');
            modal.className = 'biometric-modal';
            modal.id = 'biometric-modal';
            modal.innerHTML = `
                <div class="biometric-modal-content">
                    <div class="biometric-animation">
                        <div class="biometric-ring"></div>
                        <div class="biometric-ring"></div>
                        <div class="biometric-ring"></div>
                        <svg class="biometric-scan-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
                            <path d="M2 12C2 6.5 6.5 2 12 2a10 10 0 0 1 8 4"/>
                            <path d="M5 19.5C5.5 18 6 15 6 12c0-.7.12-1.37.34-2"/>
                            <path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/>
                            <path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/>
                            <path d="M8.65 22c.21-.66.45-1.32.57-2"/>
                            <path d="M14 13.12c0 2.38 0 6.38-1 8.88"/>
                            <path d="M2 16h.01"/>
                            <path d="M21.8 16c.2-2 .131-5.354 0-6"/>
                            <path d="M9 6.8a6 6 0 0 1 9 5.2c0 .47 0 1.17-.02 2"/>
                        </svg>
                    </div>
                    <h3>${mode === 'register' ? 'Register Biometric' : 'Verify Identity'}</h3>
                    <p>${mode === 'register' ? 'Touch the sensor or look at the camera' : 'Use fingerprint or face to sign in'}</p>
                    <button class="biometric-cancel" onclick="BiometricAuth.hideBiometricModal()">Cancel</button>
                </div>
            `;

            document.body.appendChild(modal);
            
            // Animate in
            requestAnimationFrame(() => {
                modal.classList.add('show');
            });
        }

        // Hide biometric modal
        hideBiometricModal() {
            const modal = document.getElementById('biometric-modal');
            if (modal) {
                modal.classList.remove('show');
                setTimeout(() => modal.remove(), 300);
            }
        }

        // Remove biometric registration
        async remove() {
            localStorage.removeItem('novamo_biometric_credential');
            localStorage.removeItem('novamo_biometric_user');
            this.credentialId = null;
            this.isRegistered = false;

            if (window.showToast) {
                window.showToast('Biometric authentication removed', 'info');
            }
        }

        // Get status
        getStatus() {
            return {
                supported: this.isSupported,
                registered: this.isRegistered,
                user: localStorage.getItem('novamo_biometric_user')
            };
        }
    }

    // Initialize
    const biometricAuth = new BiometricAuth();
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => biometricAuth.init());
    } else {
        biometricAuth.init();
    }

    // Export
    window.BiometricAuth = biometricAuth;

    console.log('🔐 Novamo Biometric Auth initialized');

})();
