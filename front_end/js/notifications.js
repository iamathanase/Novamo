// Novamo Push Notifications System
// Handles browser notifications, permission requests, and notification management

class NotificationManager {
    constructor() {
        this.permission = Notification.permission;
        this.vapidPublicKey = 'YOUR_VAPID_PUBLIC_KEY'; // Replace with actual key
        this.subscription = null;
    }

    // Check if notifications are supported
    isSupported() {
        return 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
    }

    // Request notification permission
    async requestPermission() {
        if (!this.isSupported()) {
            console.log('[Notifications] Not supported');
            return false;
        }

        if (this.permission === 'granted') {
            return true;
        }

        if (this.permission === 'denied') {
            console.log('[Notifications] Permission denied');
            return false;
        }

        try {
            const result = await Notification.requestPermission();
            this.permission = result;
            
            if (result === 'granted') {
                await this.subscribeToPush();
                return true;
            }
            
            return false;
        } catch (error) {
            console.error('[Notifications] Permission request failed:', error);
            return false;
        }
    }

    // Subscribe to push notifications
    async subscribeToPush() {
        try {
            const registration = await navigator.serviceWorker.ready;
            
            // Check for existing subscription
            let subscription = await registration.pushManager.getSubscription();
            
            if (!subscription) {
                // Create new subscription
                subscription = await registration.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: this.urlBase64ToUint8Array(this.vapidPublicKey)
                });
            }
            
            this.subscription = subscription;
            
            // Send subscription to server
            await this.sendSubscriptionToServer(subscription);
            
            console.log('[Notifications] Subscribed to push');
            return subscription;
        } catch (error) {
            console.error('[Notifications] Subscription failed:', error);
            throw error;
        }
    }

    // Unsubscribe from push notifications
    async unsubscribe() {
        try {
            const registration = await navigator.serviceWorker.ready;
            const subscription = await registration.pushManager.getSubscription();
            
            if (subscription) {
                await subscription.unsubscribe();
                await this.removeSubscriptionFromServer(subscription);
                this.subscription = null;
                console.log('[Notifications] Unsubscribed');
            }
        } catch (error) {
            console.error('[Notifications] Unsubscribe failed:', error);
        }
    }

    // Send subscription to server
    async sendSubscriptionToServer(subscription) {
        try {
            await fetch('/api/notifications/subscribe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('novamo_token')}`
                },
                body: JSON.stringify(subscription)
            });
        } catch (error) {
            console.error('[Notifications] Failed to send subscription:', error);
        }
    }

    // Remove subscription from server
    async removeSubscriptionFromServer(subscription) {
        try {
            await fetch('/api/notifications/unsubscribe', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('novamo_token')}`
                },
                body: JSON.stringify({ endpoint: subscription.endpoint })
            });
        } catch (error) {
            console.error('[Notifications] Failed to remove subscription:', error);
        }
    }

    // Show local notification
    show(title, options = {}) {
        if (this.permission !== 'granted') {
            console.log('[Notifications] Permission not granted');
            return null;
        }

        const defaultOptions = {
            icon: '/images/icons/icon-192x192.png',
            badge: '/images/icons/badge-72x72.png',
            vibrate: [100, 50, 100],
            requireInteraction: false,
            silent: false,
            tag: Date.now().toString(),
            renotify: false,
            data: {}
        };

        const notification = new Notification(title, { ...defaultOptions, ...options });

        notification.onclick = (event) => {
            event.preventDefault();
            window.focus();
            if (options.data?.url) {
                window.location.href = options.data.url;
            }
            notification.close();
        };

        return notification;
    }

    // Show earnings notification
    showEarnings(amount, programName) {
        return this.show('New Commission Earned! 💰', {
            body: `You earned $${amount.toFixed(2)} from ${programName}`,
            icon: '/images/icons/money-icon.png',
            tag: 'earnings',
            renotify: true,
            data: { url: '/dashboard-wallet.html' }
        });
    }

    // Show conversion notification
    showConversion(data) {
        return this.show('New Conversion! 🎉', {
            body: `Someone made a purchase through your link. Commission: $${data.commission.toFixed(2)}`,
            icon: '/images/icons/conversion-icon.png',
            tag: 'conversion',
            renotify: true,
            data: { url: '/dashboard-analytics.html' }
        });
    }

    // Show achievement notification
    showAchievement(achievement) {
        return this.show('Achievement Unlocked! 🏆', {
            body: `${achievement.name}: ${achievement.description}`,
            icon: '/images/icons/achievement-icon.png',
            tag: 'achievement',
            renotify: true,
            data: { url: '/dashboard-achievements.html' }
        });
    }

    // Show payout notification
    showPayout(amount, status) {
        const messages = {
            processing: `Your payout of $${amount.toFixed(2)} is being processed`,
            completed: `Your payout of $${amount.toFixed(2)} has been sent!`,
            failed: `Your payout of $${amount.toFixed(2)} failed. Please check your payment details.`
        };

        return this.show(`Payout ${status.charAt(0).toUpperCase() + status.slice(1)}`, {
            body: messages[status],
            icon: '/images/icons/payout-icon.png',
            tag: 'payout',
            data: { url: '/dashboard-payouts.html' }
        });
    }

    // Show daily challenge reminder
    showDailyReminder() {
        return this.show('Daily Challenges Available! ⚡', {
            body: 'Complete your daily challenges to earn bonus XP and rewards!',
            icon: '/images/icons/challenge-icon.png',
            tag: 'daily-reminder',
            data: { url: '/dashboard-achievements.html' }
        });
    }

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

    // Get notification preferences
    async getPreferences() {
        try {
            const response = await fetch('/api/notifications/preferences', {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('novamo_token')}`
                }
            });
            return response.json();
        } catch (error) {
            console.error('[Notifications] Failed to get preferences:', error);
            return null;
        }
    }

    // Update notification preferences
    async updatePreferences(preferences) {
        try {
            await fetch('/api/notifications/preferences', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${localStorage.getItem('novamo_token')}`
                },
                body: JSON.stringify(preferences)
            });
        } catch (error) {
            console.error('[Notifications] Failed to update preferences:', error);
        }
    }
}

// Create global instance
window.Notifications = new NotificationManager();

// Show permission prompt UI
function showNotificationPrompt() {
    if (window.Notifications.permission !== 'default') return;
    if (localStorage.getItem('notification_prompt_dismissed')) return;

    const prompt = document.createElement('div');
    prompt.className = 'notification-prompt';
    prompt.innerHTML = `
        <div class="notification-prompt-content">
            <div class="notification-prompt-icon">🔔</div>
            <div class="notification-prompt-text">
                <h4>Stay Updated!</h4>
                <p>Get notified about new earnings, conversions, and achievements.</p>
            </div>
            <div class="notification-prompt-actions">
                <button class="btn btn-primary btn-sm" id="enableNotifications">Enable</button>
                <button class="btn btn-outline btn-sm" id="dismissNotifications">Not Now</button>
            </div>
        </div>
    `;

    document.body.appendChild(prompt);

    document.getElementById('enableNotifications').addEventListener('click', async () => {
        const granted = await window.Notifications.requestPermission();
        if (granted) {
            prompt.remove();
            window.Realtime?.showToast('Notifications enabled! 🔔', 'success');
        }
    });

    document.getElementById('dismissNotifications').addEventListener('click', () => {
        localStorage.setItem('notification_prompt_dismissed', 'true');
        prompt.remove();
    });
}

// Show prompt after user is logged in and on dashboard
document.addEventListener('DOMContentLoaded', () => {
    if (localStorage.getItem('novamo_user') && window.location.pathname.includes('dashboard')) {
        setTimeout(showNotificationPrompt, 3000);
    }
});
