/**
 * Novamo Haptic Feedback System
 * Provides tactile feedback on mobile devices
 * Uses Vibration API with fallbacks
 */

(function() {
    'use strict';

    const Haptics = {
        // Check if vibration is supported
        isSupported: function() {
            return 'vibrate' in navigator;
        },

        // Light tap - for UI interactions
        light: function() {
            if (!this.isSupported() || this.isMuted()) return;
            navigator.vibrate(10);
        },

        // Medium tap - for confirmations
        medium: function() {
            if (!this.isSupported() || this.isMuted()) return;
            navigator.vibrate(25);
        },

        // Heavy tap - for important actions
        heavy: function() {
            if (!this.isSupported() || this.isMuted()) return;
            navigator.vibrate(50);
        },

        // Double tap pattern
        double: function() {
            if (!this.isSupported() || this.isMuted()) return;
            navigator.vibrate([20, 50, 20]);
        },

        // Triple tap pattern
        triple: function() {
            if (!this.isSupported() || this.isMuted()) return;
            navigator.vibrate([15, 30, 15, 30, 15]);
        },

        // Success pattern - ascending
        success: function() {
            if (!this.isSupported() || this.isMuted()) return;
            navigator.vibrate([10, 30, 20, 30, 40]);
        },

        // Error pattern - harsh
        error: function() {
            if (!this.isSupported() || this.isMuted()) return;
            navigator.vibrate([100, 50, 100]);
        },

        // Warning pattern
        warning: function() {
            if (!this.isSupported() || this.isMuted()) return;
            navigator.vibrate([50, 100, 50]);
        },

        // Notification pattern
        notification: function() {
            if (!this.isSupported() || this.isMuted()) return;
            navigator.vibrate([30, 50, 30, 50, 60]);
        },

        // Achievement unlocked - celebratory
        achievement: function() {
            if (!this.isSupported() || this.isMuted()) return;
            navigator.vibrate([20, 40, 20, 40, 20, 40, 80]);
        },

        // Money/coin received
        coin: function() {
            if (!this.isSupported() || this.isMuted()) return;
            navigator.vibrate([15, 20, 25]);
        },

        // Level up - epic
        levelUp: function() {
            if (!this.isSupported() || this.isMuted()) return;
            navigator.vibrate([30, 50, 30, 50, 30, 50, 100, 50, 150]);
        },

        // Heartbeat pattern
        heartbeat: function() {
            if (!this.isSupported() || this.isMuted()) return;
            navigator.vibrate([60, 100, 30, 400, 60, 100, 30]);
        },

        // Custom pattern
        custom: function(pattern) {
            if (!this.isSupported() || this.isMuted()) return;
            if (Array.isArray(pattern)) {
                navigator.vibrate(pattern);
            }
        },

        // Stop vibration
        stop: function() {
            if (this.isSupported()) {
                navigator.vibrate(0);
            }
        },

        // Mute/unmute
        mute: function() {
            localStorage.setItem('novamo_haptics_muted', 'true');
        },

        unmute: function() {
            localStorage.setItem('novamo_haptics_muted', 'false');
        },

        toggleMute: function() {
            const muted = this.isMuted();
            if (muted) {
                this.unmute();
            } else {
                this.mute();
            }
            return !muted;
        },

        isMuted: function() {
            return localStorage.getItem('novamo_haptics_muted') === 'true';
        }
    };

    // Auto-attach haptics to interactive elements
    function attachHaptics() {
        // Buttons
        document.querySelectorAll('button, .btn').forEach(el => {
            if (!el.dataset.noHaptic) {
                el.addEventListener('touchstart', () => Haptics.light(), { passive: true });
            }
        });

        // Links
        document.querySelectorAll('a').forEach(el => {
            if (!el.dataset.noHaptic) {
                el.addEventListener('touchstart', () => Haptics.light(), { passive: true });
            }
        });

        // Form inputs on focus
        document.querySelectorAll('input, select, textarea').forEach(el => {
            el.addEventListener('focus', () => Haptics.light());
        });

        // Toggle switches
        document.querySelectorAll('[type="checkbox"], [type="radio"]').forEach(el => {
            el.addEventListener('change', () => Haptics.medium());
        });
    }

    // Initialize
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', attachHaptics);
    } else {
        attachHaptics();
    }

    // Export
    window.Haptics = Haptics;

    console.log('📳 Novamo Haptics initialized');

})();
