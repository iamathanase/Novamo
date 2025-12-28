/**
 * Novamo Real-Time Features
 * WebSocket connections, live notifications, real-time updates
 */

(function() {
    'use strict';

    // =====================================================
    // WEBSOCKET CLIENT
    // =====================================================

    class RealtimeClient {
        constructor(options = {}) {
            this.url = options.url || this.getWebSocketUrl();
            this.socket = null;
            this.reconnectAttempts = 0;
            this.maxReconnectAttempts = options.maxReconnectAttempts || 5;
            this.reconnectDelay = options.reconnectDelay || 3000;
            this.listeners = new Map();
            this.connected = false;
            this.userId = null;
            this.heartbeatInterval = null;
        }

        // Get WebSocket URL
        getWebSocketUrl() {
            const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
            return `${protocol}//${window.location.host}/ws`;
        }

        // Connect to WebSocket server
        connect(userId) {
            if (this.socket && this.socket.readyState === WebSocket.OPEN) {
                return Promise.resolve();
            }

            this.userId = userId;

            return new Promise((resolve, reject) => {
                try {
                    this.socket = new WebSocket(this.url);

                    this.socket.onopen = () => {
                        console.log('WebSocket connected');
                        this.connected = true;
                        this.reconnectAttempts = 0;
                        
                        // Authenticate
                        this.send('auth', { 
                            userId: this.userId,
                            token: localStorage.getItem('novamo_token')
                        });

                        // Start heartbeat
                        this.startHeartbeat();
                        
                        this.emit('connected');
                        resolve();
                    };

                    this.socket.onmessage = (event) => {
                        try {
                            const data = JSON.parse(event.data);
                            this.handleMessage(data);
                        } catch (e) {
                            console.error('Failed to parse WebSocket message:', e);
                        }
                    };

                    this.socket.onclose = (event) => {
                        console.log('WebSocket disconnected:', event.code, event.reason);
                        this.connected = false;
                        this.stopHeartbeat();
                        this.emit('disconnected');
                        
                        // Attempt reconnection
                        if (!event.wasClean && this.reconnectAttempts < this.maxReconnectAttempts) {
                            this.scheduleReconnect();
                        }
                    };

                    this.socket.onerror = (error) => {
                        console.error('WebSocket error:', error);
                        this.emit('error', error);
                        reject(error);
                    };

                } catch (error) {
                    reject(error);
                }
            });
        }

        // Disconnect
        disconnect() {
            this.stopHeartbeat();
            if (this.socket) {
                this.socket.close(1000, 'User disconnected');
                this.socket = null;
            }
            this.connected = false;
        }

        // Send message
        send(type, payload = {}) {
            if (this.socket && this.socket.readyState === WebSocket.OPEN) {
                this.socket.send(JSON.stringify({ type, payload, timestamp: Date.now() }));
            }
        }

        // Handle incoming message
        handleMessage(data) {
            const { type, payload } = data;
            
            switch (type) {
                case 'notification':
                    this.handleNotification(payload);
                    break;
                case 'earning':
                    this.handleEarning(payload);
                    break;
                case 'click':
                    this.handleClick(payload);
                    break;
                case 'conversion':
                    this.handleConversion(payload);
                    break;
                case 'leaderboard':
                    this.handleLeaderboardUpdate(payload);
                    break;
                case 'achievement':
                    this.handleAchievement(payload);
                    break;
                case 'pong':
                    // Heartbeat response
                    break;
                default:
                    this.emit(type, payload);
            }
        }

        // Handle notification
        handleNotification(data) {
            this.emit('notification', data);
            
            // Show toast notification
            if (window.showToast) {
                showToast(data.message, data.type || 'info');
            }

            // Update notification badge
            this.updateNotificationBadge();

            // Show browser notification if permitted
            this.showBrowserNotification(data);
        }

        // Handle new earning
        handleEarning(data) {
            this.emit('earning', data);
            
            // Show celebration for significant earnings
            if (data.amount >= 10 && window.showToast) {
                showToast(`💰 You earned $${data.amount.toFixed(2)} from ${data.program}!`, 'success');
                
                if (data.amount >= 50 && window.celebrate) {
                    celebrate();
                }
            }

            // Update earnings display
            this.updateEarningsDisplay(data);
        }

        // Handle click event
        handleClick(data) {
            this.emit('click', data);
            this.updateClickCounter(data);
        }

        // Handle conversion
        handleConversion(data) {
            this.emit('conversion', data);
            
            if (window.showToast) {
                showToast(`🎯 New conversion! $${data.commission.toFixed(2)} earned`, 'success');
            }
        }

        // Handle leaderboard update
        handleLeaderboardUpdate(data) {
            this.emit('leaderboard', data);
            this.updateLeaderboard(data);
        }

        // Handle achievement unlock
        handleAchievement(data) {
            this.emit('achievement', data);
            
            if (window.showToast) {
                showToast(`🏆 Achievement Unlocked: ${data.name}!`, 'success');
            }
            
            if (window.celebrate) {
                celebrate();
            }
        }

        // Update notification badge
        updateNotificationBadge() {
            const badges = document.querySelectorAll('.notification-dot, .admin-header-btn .dot');
            badges.forEach(badge => {
                badge.style.display = 'block';
            });
        }

        // Update earnings display
        updateEarningsDisplay(data) {
            const earningsElements = document.querySelectorAll('[data-earnings]');
            earningsElements.forEach(el => {
                const current = parseFloat(el.textContent.replace(/[^0-9.-]+/g, '')) || 0;
                const newValue = current + data.amount;
                el.textContent = '$' + newValue.toFixed(2);
                el.classList.add('earnings-updated');
                setTimeout(() => el.classList.remove('earnings-updated'), 1000);
            });
        }

        // Update click counter
        updateClickCounter(data) {
            const clickElements = document.querySelectorAll('[data-clicks]');
            clickElements.forEach(el => {
                const current = parseInt(el.textContent.replace(/,/g, '')) || 0;
                el.textContent = (current + 1).toLocaleString();
            });
        }

        // Update leaderboard
        updateLeaderboard(data) {
            const leaderboard = document.querySelector('.leaderboard-list');
            if (leaderboard && data.entries) {
                // Update leaderboard entries
                data.entries.forEach((entry, index) => {
                    const item = leaderboard.children[index];
                    if (item) {
                        const nameEl = item.querySelector('.leaderboard-name');
                        const earningsEl = item.querySelector('.leaderboard-earnings');
                        if (nameEl) nameEl.textContent = entry.name;
                        if (earningsEl) earningsEl.textContent = '$' + entry.earnings.toLocaleString();
                    }
                });
            }
        }

        // Show browser notification
        async showBrowserNotification(data) {
            if (!('Notification' in window)) return;
            
            if (Notification.permission === 'granted') {
                new Notification(data.title || 'Novamo', {
                    body: data.message,
                    icon: '/images/Novamo.png',
                    badge: '/images/Novamo.png',
                    tag: data.id || 'novamo-notification'
                });
            } else if (Notification.permission !== 'denied') {
                const permission = await Notification.requestPermission();
                if (permission === 'granted') {
                    this.showBrowserNotification(data);
                }
            }
        }

        // Start heartbeat
        startHeartbeat() {
            this.heartbeatInterval = setInterval(() => {
                this.send('ping');
            }, 30000);
        }

        // Stop heartbeat
        stopHeartbeat() {
            if (this.heartbeatInterval) {
                clearInterval(this.heartbeatInterval);
                this.heartbeatInterval = null;
            }
        }

        // Schedule reconnection
        scheduleReconnect() {
            this.reconnectAttempts++;
            const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
            
            console.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);
            
            setTimeout(() => {
                if (this.userId) {
                    this.connect(this.userId);
                }
            }, delay);
        }

        // Event emitter methods
        on(event, callback) {
            if (!this.listeners.has(event)) {
                this.listeners.set(event, []);
            }
            this.listeners.get(event).push(callback);
        }

        off(event, callback) {
            if (this.listeners.has(event)) {
                const callbacks = this.listeners.get(event);
                const index = callbacks.indexOf(callback);
                if (index > -1) {
                    callbacks.splice(index, 1);
                }
            }
        }

        emit(event, data) {
            if (this.listeners.has(event)) {
                this.listeners.get(event).forEach(callback => {
                    try {
                        callback(data);
                    } catch (e) {
                        console.error('Event listener error:', e);
                    }
                });
            }
        }
    }

    // =====================================================
    // LIVE NOTIFICATIONS
    // =====================================================

    const liveNotifications = {
        client: null,

        init(userId) {
            this.client = new RealtimeClient();
            
            // Connect if user is logged in
            if (userId) {
                this.client.connect(userId).catch(err => {
                    console.log('WebSocket not available, using polling fallback');
                    this.startPolling();
                });
            }
        },

        // Fallback polling for notifications
        startPolling() {
            setInterval(async () => {
                try {
                    const response = await fetch('/back_end/api/notifications.php?action=unread');
                    const data = await response.json();
                    
                    if (data.notifications && data.notifications.length > 0) {
                        data.notifications.forEach(notif => {
                            this.client.handleNotification(notif);
                        });
                    }
                } catch (error) {
                    // Silently fail
                }
            }, 30000); // Poll every 30 seconds
        },

        // Subscribe to events
        on(event, callback) {
            if (this.client) {
                this.client.on(event, callback);
            }
        },

        // Disconnect
        disconnect() {
            if (this.client) {
                this.client.disconnect();
            }
        }
    };

    // =====================================================
    // LIVE STATS COUNTER
    // =====================================================

    const liveStats = {
        // Animate counter
        animateCounter(element, targetValue, duration = 1000) {
            const startValue = parseFloat(element.textContent.replace(/[^0-9.-]+/g, '')) || 0;
            const startTime = performance.now();
            const isDecimal = targetValue % 1 !== 0;
            const prefix = element.dataset.prefix || '';
            const suffix = element.dataset.suffix || '';

            const animate = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Easing function
                const easeOutQuart = 1 - Math.pow(1 - progress, 4);
                const currentValue = startValue + (targetValue - startValue) * easeOutQuart;
                
                if (isDecimal) {
                    element.textContent = prefix + currentValue.toFixed(2) + suffix;
                } else {
                    element.textContent = prefix + Math.round(currentValue).toLocaleString() + suffix;
                }

                if (progress < 1) {
                    requestAnimationFrame(animate);
                }
            };

            requestAnimationFrame(animate);
        },

        // Update stat card
        updateStat(selector, value) {
            const element = document.querySelector(selector);
            if (element) {
                this.animateCounter(element, value);
            }
        }
    };

    // =====================================================
    // PRESENCE SYSTEM
    // =====================================================

    const presence = {
        // Update user presence
        updatePresence(status = 'online') {
            if (liveNotifications.client && liveNotifications.client.connected) {
                liveNotifications.client.send('presence', { status });
            }
        },

        // Track page visibility
        init() {
            document.addEventListener('visibilitychange', () => {
                if (document.hidden) {
                    this.updatePresence('away');
                } else {
                    this.updatePresence('online');
                }
            });

            // Update presence on activity
            let activityTimeout;
            const resetActivity = () => {
                clearTimeout(activityTimeout);
                this.updatePresence('online');
                activityTimeout = setTimeout(() => {
                    this.updatePresence('idle');
                }, 5 * 60 * 1000); // 5 minutes
            };

            ['mousemove', 'keydown', 'scroll', 'click'].forEach(event => {
                document.addEventListener(event, resetActivity, { passive: true });
            });
        }
    };

    // =====================================================
    // INITIALIZE
    // =====================================================

    function init() {
        // Get user ID from auth
        const user = JSON.parse(localStorage.getItem('novamo_user') || '{}');
        
        if (user.id) {
            liveNotifications.init(user.id);
            presence.init();
        }

        // Request notification permission
        if ('Notification' in window && Notification.permission === 'default') {
            // Ask for permission after user interaction
            document.addEventListener('click', function askPermission() {
                Notification.requestPermission();
                document.removeEventListener('click', askPermission);
            }, { once: true });
        }
    }

    // Run on load
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Export to window
    window.RealtimeClient = RealtimeClient;
    window.liveNotifications = liveNotifications;
    window.liveStats = liveStats;
    window.presence = presence;

})();
