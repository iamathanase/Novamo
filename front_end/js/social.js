/**
 * Novamo Social Features
 * Social sharing, social login, referral system
 */

(function() {
    'use strict';

    // =====================================================
    // SOCIAL SHARE
    // =====================================================

    const socialShare = {
        // Share to specific platform
        share(platform, data) {
            const { url, title, text, hashtags } = data;
            const encodedUrl = encodeURIComponent(url);
            const encodedTitle = encodeURIComponent(title || '');
            const encodedText = encodeURIComponent(text || '');
            const encodedHashtags = hashtags ? hashtags.join(',') : '';

            const shareUrls = {
                twitter: `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}${encodedHashtags ? '&hashtags=' + encodedHashtags : ''}`,
                facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
                linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
                whatsapp: `https://wa.me/?text=${encodedText}%20${encodedUrl}`,
                telegram: `https://t.me/share/url?url=${encodedUrl}&text=${encodedText}`,
                reddit: `https://reddit.com/submit?url=${encodedUrl}&title=${encodedTitle}`,
                pinterest: `https://pinterest.com/pin/create/button/?url=${encodedUrl}&description=${encodedText}`,
                email: `mailto:?subject=${encodedTitle}&body=${encodedText}%0A%0A${encodedUrl}`
            };

            const shareUrl = shareUrls[platform];
            if (shareUrl) {
                if (platform === 'email') {
                    window.location.href = shareUrl;
                } else {
                    window.open(shareUrl, '_blank', 'width=600,height=400,scrollbars=yes');
                }
                return true;
            }
            return false;
        },

        // Native share (mobile)
        async nativeShare(data) {
            if (navigator.share) {
                try {
                    await navigator.share({
                        title: data.title,
                        text: data.text,
                        url: data.url
                    });
                    return true;
                } catch (err) {
                    if (err.name !== 'AbortError') {
                        console.error('Share failed:', err);
                    }
                }
            }
            return false;
        },

        // Create share buttons
        createShareButtons(data, options = {}) {
            const platforms = options.platforms || ['twitter', 'facebook', 'linkedin', 'whatsapp', 'telegram'];
            const showNative = options.showNative !== false && navigator.share;
            const size = options.size || 'medium';

            const container = document.createElement('div');
            container.className = `share-buttons share-buttons-${size}`;

            // Native share button (mobile)
            if (showNative) {
                const nativeBtn = document.createElement('button');
                nativeBtn.className = 'share-btn share-btn-native';
                nativeBtn.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/>
                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                    </svg>
                    <span>Share</span>
                `;
                nativeBtn.addEventListener('click', () => this.nativeShare(data));
                container.appendChild(nativeBtn);
            }

            // Platform buttons
            const icons = {
                twitter: '<svg viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
                facebook: '<svg viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
                linkedin: '<svg viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>',
                whatsapp: '<svg viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>',
                telegram: '<svg viewBox="0 0 24 24"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>',
                reddit: '<svg viewBox="0 0 24 24"><path d="M12 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0zm5.01 4.744c.688 0 1.25.561 1.25 1.249a1.25 1.25 0 0 1-2.498.056l-2.597-.547-.8 3.747c1.824.07 3.48.632 4.674 1.488.308-.309.73-.491 1.207-.491.968 0 1.754.786 1.754 1.754 0 .716-.435 1.333-1.01 1.614a3.111 3.111 0 0 1 .042.52c0 2.694-3.13 4.87-7.004 4.87-3.874 0-7.004-2.176-7.004-4.87 0-.183.015-.366.043-.534A1.748 1.748 0 0 1 4.028 12c0-.968.786-1.754 1.754-1.754.463 0 .898.196 1.207.49 1.207-.883 2.878-1.43 4.744-1.487l.885-4.182a.342.342 0 0 1 .14-.197.35.35 0 0 1 .238-.042l2.906.617a1.214 1.214 0 0 1 1.108-.701zM9.25 12C8.561 12 8 12.562 8 13.25c0 .687.561 1.248 1.25 1.248.687 0 1.248-.561 1.248-1.249 0-.688-.561-1.249-1.249-1.249zm5.5 0c-.687 0-1.248.561-1.248 1.25 0 .687.561 1.248 1.249 1.248.688 0 1.249-.561 1.249-1.249 0-.687-.562-1.249-1.25-1.249zm-5.466 3.99a.327.327 0 0 0-.231.094.33.33 0 0 0 0 .463c.842.842 2.484.913 2.961.913.477 0 2.105-.056 2.961-.913a.361.361 0 0 0 .029-.463.33.33 0 0 0-.464 0c-.547.533-1.684.73-2.512.73-.828 0-1.979-.196-2.512-.73a.326.326 0 0 0-.232-.095z"/></svg>',
                email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>'
            };

            platforms.forEach(platform => {
                const btn = document.createElement('button');
                btn.className = `share-btn share-btn-${platform}`;
                btn.title = `Share on ${platform.charAt(0).toUpperCase() + platform.slice(1)}`;
                btn.innerHTML = icons[platform] || '';
                btn.addEventListener('click', () => this.share(platform, data));
                container.appendChild(btn);
            });

            // Copy link button
            if (options.showCopy !== false) {
                const copyBtn = document.createElement('button');
                copyBtn.className = 'share-btn share-btn-copy';
                copyBtn.title = 'Copy link';
                copyBtn.innerHTML = `
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                    </svg>
                `;
                copyBtn.addEventListener('click', async () => {
                    if (window.copyToClipboard) {
                        await copyToClipboard(data.url);
                    }
                });
                container.appendChild(copyBtn);
            }

            return container;
        }
    };

    // =====================================================
    // SOCIAL LOGIN
    // =====================================================

    const socialLogin = {
        // OAuth configuration (replace with your actual client IDs)
        config: {
            google: {
                clientId: 'YOUR_GOOGLE_CLIENT_ID',
                redirectUri: window.location.origin + '/auth/google/callback'
            },
            facebook: {
                appId: 'YOUR_FACEBOOK_APP_ID',
                redirectUri: window.location.origin + '/auth/facebook/callback'
            },
            twitter: {
                clientId: 'YOUR_TWITTER_CLIENT_ID',
                redirectUri: window.location.origin + '/auth/twitter/callback'
            }
        },

        // Initialize Google Sign-In
        initGoogle() {
            if (window.google) {
                google.accounts.id.initialize({
                    client_id: this.config.google.clientId,
                    callback: this.handleGoogleResponse.bind(this)
                });
            }
        },

        // Google login
        loginWithGoogle() {
            if (window.google) {
                google.accounts.id.prompt();
            } else {
                // Fallback to OAuth redirect
                const params = new URLSearchParams({
                    client_id: this.config.google.clientId,
                    redirect_uri: this.config.google.redirectUri,
                    response_type: 'code',
                    scope: 'email profile',
                    access_type: 'offline'
                });
                window.location.href = `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
            }
        },

        // Handle Google response
        async handleGoogleResponse(response) {
            try {
                const result = await fetch('https://novamo.wuaze.com/api/auth.php?action=google_oauth', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ credential: response.credential })
                });
                const data = await result.json();
                
                if (data.success) {
                    localStorage.setItem('novamo_token', data.token);
                    localStorage.setItem('novamo_user', JSON.stringify(data.user));
                    window.location.href = '/dashboard.html';
                } else {
                    if (window.showToast) showToast(data.message || 'Login failed', 'error');
                }
            } catch (error) {
                if (window.showToast) showToast('Login failed. Please try again.', 'error');
            }
        },

        // Facebook login
        loginWithFacebook() {
            const params = new URLSearchParams({
                client_id: this.config.facebook.appId,
                redirect_uri: this.config.facebook.redirectUri,
                scope: 'email,public_profile',
                response_type: 'code'
            });
            window.location.href = `https://www.facebook.com/v18.0/dialog/oauth?${params}`;
        },

        // Twitter login
        loginWithTwitter() {
            const params = new URLSearchParams({
                client_id: this.config.twitter.clientId,
                redirect_uri: this.config.twitter.redirectUri,
                response_type: 'code',
                scope: 'tweet.read users.read',
                code_challenge: this.generateCodeChallenge(),
                code_challenge_method: 'S256'
            });
            window.location.href = `https://twitter.com/i/oauth2/authorize?${params}`;
        },

        // Generate PKCE code challenge
        generateCodeChallenge() {
            const verifier = this.generateRandomString(128);
            sessionStorage.setItem('twitter_code_verifier', verifier);
            return verifier; // In production, hash this with SHA256
        },

        generateRandomString(length) {
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
            let result = '';
            for (let i = 0; i < length; i++) {
                result += chars.charAt(Math.floor(Math.random() * chars.length));
            }
            return result;
        },

        // Create social login buttons
        createLoginButtons(options = {}) {
            const container = document.createElement('div');
            container.className = 'social-login-buttons';

            const providers = options.providers || ['google', 'facebook', 'twitter'];

            const buttons = {
                google: {
                    label: 'Continue with Google',
                    icon: '<svg viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>',
                    action: () => this.loginWithGoogle()
                },
                facebook: {
                    label: 'Continue with Facebook',
                    icon: '<svg viewBox="0 0 24 24" fill="#1877F2"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>',
                    action: () => this.loginWithFacebook()
                },
                twitter: {
                    label: 'Continue with X',
                    icon: '<svg viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>',
                    action: () => this.loginWithTwitter()
                }
            };

            providers.forEach(provider => {
                if (buttons[provider]) {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = `social-login-btn social-login-${provider}`;
                    btn.innerHTML = `${buttons[provider].icon}<span>${buttons[provider].label}</span>`;
                    btn.addEventListener('click', buttons[provider].action);
                    container.appendChild(btn);
                }
            });

            return container;
        }
    };

    // =====================================================
    // REFERRAL SYSTEM
    // =====================================================

    const referralSystem = {
        // Get referral code from URL
        getReferralFromUrl() {
            const params = new URLSearchParams(window.location.search);
            return params.get('ref') || params.get('referral');
        },

        // Store referral code
        storeReferral(code) {
            if (code) {
                localStorage.setItem('novamo_referral', code);
                localStorage.setItem('novamo_referral_time', Date.now());
            }
        },

        // Get stored referral
        getStoredReferral() {
            const code = localStorage.getItem('novamo_referral');
            const time = localStorage.getItem('novamo_referral_time');
            
            // Referral expires after 30 days
            if (code && time) {
                const thirtyDays = 30 * 24 * 60 * 60 * 1000;
                if (Date.now() - parseInt(time) < thirtyDays) {
                    return code;
                }
                this.clearReferral();
            }
            return null;
        },

        // Clear referral
        clearReferral() {
            localStorage.removeItem('novamo_referral');
            localStorage.removeItem('novamo_referral_time');
        },

        // Generate referral link
        generateReferralLink(code) {
            return `${window.location.origin}/register.html?ref=${code}`;
        },

        // Track referral
        async trackReferral(referralCode, newUserId) {
            try {
                await fetch('/back_end/api/referrals.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        referral_code: referralCode,
                        new_user_id: newUserId
                    })
                });
            } catch (error) {
                console.error('Failed to track referral:', error);
            }
        },

        // Initialize
        init() {
            const refCode = this.getReferralFromUrl();
            if (refCode) {
                this.storeReferral(refCode);
            }
        }
    };

    // Initialize referral tracking
    referralSystem.init();

    // Export to window
    window.socialShare = socialShare;
    window.socialLogin = socialLogin;
    window.referralSystem = referralSystem;

})();
