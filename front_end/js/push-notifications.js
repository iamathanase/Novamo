/**
 * Novamo Push Notifications
 * Browser and mobile push notification system
 */

(function() {
    'use strict';

    class PushNotifications {
        constructor() {
            this.permission = 'default';
            this.subscription = null;
            this.vapidPublicKey = 'YOUR_VAPID_PUBLIC_KEY'; // Replace with actual key
        }

        // Check if push is supported
        isSupported() {
            return 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
        }

        // Initialize
        async init() {
            if (!this.isSupported()) {
                console.log('Push notifications not supported');
                return false;
            }

            this.permission = Notification.permission;
            
            // Show permission prompt after delay if not decided
            if (this.permission === 'default') {
                setTimeout(() => this.showPermissionPrompt(), 5000);
            }

            return true;
        }

        // Show custom permission prompt
        showPermissionPrompt() {
            // Don't show if already decided or dismissed recently
            if (this.permission !== 'default') return;
            if (localStorage.getItem('novamo_push_dismissed')) {
                const dismissed = parseInt(localStorage.getItem('novamo_push_dismissed'));
                if (Date.now() - dismissed < 7 * 24 * 60 * 60 * 1000) return; // 7 days
            }

            const prompt = document.createElement('div');
            prompt.className = 'notification-prompt';
            prompt.id = 'push-prompt';
            prompt.innerHTML = `
                <div class="notification-prompt-content">
                    <div class="notification-prompt-icon">
                        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/>
                            <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>
                        </svg>
                    </div>
                    <div class="notification-prompt-text">
                        <h4>Stay Updated!</h4>
                        <p>Get instant notifications for new earnings, achievements, and opportunities.</p>
                        <div class="notification-prompt-actions">
                            <button class="btn-allow" onclick="PushNotifications.requestPermission()">Enable</button>
                            <button class="btn-later" onclick="PushNotifications.dismissPrompt()">Later</button>
                        </div>
                    </div>
                </div>
            `;

            document.body.appendChild(prompt);
        }

        // Request permission
        async requestPermission() {
            this.dismissPrompt();

            try {
                const permission = await Notification.requestPermission();
                this.permission = permission;

                if (permission === 'granted') {
                    await this.subscribe();
                    this.showLocalNotification('Notifications Enabled! 🔔', {
                        body: "You'll now receive updates on earnings, achievements, and more!",
                        icon: 'images/Novamo.png'
                    });
                    
                    if (window.showToast) {
                        window.showToast('Push notifications enabled!', 'success');
                    }
                }
            } catch (error) {
                console.error('Error requesting notification permission:', error);
            }
        }

        // Dismiss prompt
        dismissPrompt() {
            const prompt = document.getElementById('push-prompt');
            if (prompt) {
                prompt.remove();
            }
            localStorage.setItem('novamo_push_dismissed', Date.now().toString());
        }

        // Subscribe to push
        async subscribe() {
            try {
                const registration = await navigator.serviceWorker.ready;
                
                const subscription = await registration.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: this.urlBase64ToUint8Array(this.vapidPublicKey)
                });

                this.subscription = subscription;
                
                // Send subscription to server
                await this.sendSubscriptionToServer(subscription);
                
                return subscription;
            } catch (error) {
                console.error('Error subscribing to push:', error);
                return null;
            }
        }

        // Unsubscribe
        async unsubscribe() {
            if (!this.subscription) return;

            try {
                await this.subscription.unsubscribe();
                this.subscription = null;
                
                if (window.showToast) {
                    window.showToast('Push notifications disabled', 'info');
                }
            } catch (error) {
                console.error('Error unsubscribing:', error);
            }
        }

        // Send subscription to server
        async sendSubscriptionToServer(subscription) {
            try {
                await fetch('/back_end/api/push-subscribe.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        subscription: subscription.toJSON(),
                        userId: localStorage.getItem('novamo_user_id')
                    })
                });
            } catch (error) {
                console.log('Could not save subscription to server');
            }
        }

        // Show local notification (for testing/demo)
        showLocalNotification(title, options = {}) {
            if (this.permission !== 'granted') return;

            const defaultOptions = {
                icon: 'images/Novamo.png',
                badge: 'images/Novamo.png',
                vibrate: [100, 50, 100],
                requireInteraction: false,
                silent: false,
                ...options
            };

            // Play sound
            if (window.NovamoSounds && !defaultOptions.silent) {
                window.NovamoSounds.notification();
            }

            // Haptic feedback
            if (window.Haptics) {
                window.Haptics.notification();
            }

            return new Notification(title, defaultOptions);
        }

        // Notification templates
        notify = {
            earning: (amount, program) => {
                this.showLocalNotification(`💰 New Commission: $${amount}`, {
                    body: `You earned from ${program}!`,
                    tag: 'earning',
                    data: { url: 'dashboard-wallet.html' }
                });
            },

            click: (count) => {
                this.showLocalNotification(`👆 ${count} New Clicks!`, {
                    body: 'Your links are getting traffic!',
                    tag: 'clicks',
                    data: { url: 'dashboard-analytics.html' }
                });
            },

            conversion: (program) => {
                this.showLocalNotification('🎯 New Conversion!', {
                    body: `Someone made a purchase through your ${program} link!`,
                    tag: 'conversion',
                    data: { url: 'dashboard-analytics.html' }
                });
            },

            achievement: (name) => {
                this.showLocalNotification('🏆 Achievement Unlocked!', {
                    body: `You earned: ${name}`,
                    tag: 'achievement',
                    data: { url: 'dashboard-achievements.html' }
                });
            },

            levelUp: (level) => {
                this.showLocalNotification(`⬆️ Level ${level}!`, {
                    body: 'Congratulations on leveling up!',
                    tag: 'level',
                    data: { url: 'dashboard-achievements.html' }
                });
            },

            payout: (amount) => {
                this.showLocalNotification(`💸 Payout Processed: $${amount}`, {
                    body: 'Your withdrawal has been sent!',
                    tag: 'payout',
                    data: { url: 'dashboard-payouts.html' }
                });
            },

            reminder: (message) => {
                this.showLocalNotification('📢 Reminder', {
                    body: message,
                    tag: 'reminder'
                });
            },

            newProgram: (name) => {
                this.showLocalNotification('🆕 New Program Available!', {
                    body: `${name} is now accepting affiliates`,
                    tag: 'program',
                    data: { url: 'dashboard-programs.html' }
                });
            }
        };

        // Helper: Convert VAPID key
        urlBase64ToUint8Array(base64String) {
            const padding = '='.repeat((4 - base64String.length % 4) % 4);
            const base64 = (base64String + padding)
                .replace(/-/g, '+')
                .replace(/_/g, '/');

            const rawData = window.atob(base64);
            const outputArray = new Uint8Array(rawData.length);

            for (let i = 0; i < rawData.length; ++i) {
                outputArray[i] = rawData.charCodeAt(i);
            }
            return outputArray;
        }

        // Check subscription status
        async getSubscriptionStatus() {
            if (!this.isSupported()) return 'unsupported';
            if (this.permission === 'denied') return 'denied';
            if (this.permission === 'default') return 'prompt';
            
            const registration = await navigator.serviceWorker.ready;
            const subscription = await registration.pushManager.getSubscription();
            
            return subscription ? 'subscribed' : 'unsubscribed';
        }
    }

    // Initialize
    const pushNotifications = new PushNotifications();
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            if (window.location.pathname.includes('dashboard')) {
                pushNotifications.init();
            }
        });
    } else {
        if (window.location.pathname.includes('dashboard')) {
            pushNotifications.init();
        }
    }

    // Export
    window.PushNotifications = pushNotifications;

    console.log('🔔 Novamo Push Notifications initialized');

})();
