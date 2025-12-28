/**
 * Novamo Live Activity Feed
 * Shows real-time activity from other users (simulated for demo)
 * Creates social proof and engagement
 */

(function() {
    'use strict';

    // Sample data for demo
    const sampleUsers = [
        { name: 'Sarah M.', initials: 'SM', country: '🇺🇸' },
        { name: 'James K.', initials: 'JK', country: '🇬🇧' },
        { name: 'Emily R.', initials: 'ER', country: '🇨🇦' },
        { name: 'Michael T.', initials: 'MT', country: '🇦🇺' },
        { name: 'Lisa W.', initials: 'LW', country: '🇩🇪' },
        { name: 'David C.', initials: 'DC', country: '🇫🇷' },
        { name: 'Anna P.', initials: 'AP', country: '🇪🇸' },
        { name: 'Chris B.', initials: 'CB', country: '🇳🇬' },
        { name: 'Maria G.', initials: 'MG', country: '🇧🇷' },
        { name: 'John D.', initials: 'JD', country: '🇮🇳' },
        { name: 'Sophie L.', initials: 'SL', country: '🇯🇵' },
        { name: 'Alex N.', initials: 'AN', country: '🇰🇷' },
    ];

    const activityTypes = [
        { type: 'sale', template: '{name} just earned <strong>${amount}</strong>', icon: '💰' },
        { type: 'signup', template: '{name} {country} just joined Novamo!', icon: '🎉' },
        { type: 'withdrawal', template: '{name} withdrew <strong>${amount}</strong>', icon: '💸' },
        { type: 'achievement', template: '{name} unlocked <strong>{achievement}</strong>', icon: '🏆' },
        { type: 'level', template: '{name} reached <strong>Level {level}</strong>!', icon: '⬆️' },
        { type: 'streak', template: '{name} hit a <strong>{days}-day streak</strong>! 🔥', icon: '🔥' },
    ];

    const achievements = [
        'First Sale', 'Speed Demon', 'Social Butterfly', 'Link Master',
        'Traffic King', 'Conversion Pro', 'Top Earner', 'Community Star'
    ];

    class LiveFeed {
        constructor(options = {}) {
            this.container = null;
            this.maxItems = options.maxItems || 3;
            this.interval = options.interval || 8000; // 8 seconds between activities
            this.enabled = options.enabled !== false;
            this.items = [];
            this.timer = null;
        }

        init() {
            if (!this.enabled) return;
            
            // Only show on dashboard pages
            if (!window.location.pathname.includes('dashboard')) return;
            
            this.createContainer();
            this.start();
        }

        createContainer() {
            this.container = document.createElement('div');
            this.container.className = 'live-feed';
            this.container.id = 'live-feed';
            document.body.appendChild(this.container);
        }

        start() {
            // Show first activity after 3 seconds
            setTimeout(() => this.showActivity(), 3000);
            
            // Then show activities at regular intervals
            this.timer = setInterval(() => this.showActivity(), this.interval);
        }

        stop() {
            if (this.timer) {
                clearInterval(this.timer);
                this.timer = null;
            }
        }

        showActivity() {
            const activity = this.generateActivity();
            this.addItem(activity);
        }

        generateActivity() {
            const user = sampleUsers[Math.floor(Math.random() * sampleUsers.length)];
            const activityType = activityTypes[Math.floor(Math.random() * activityTypes.length)];
            
            let text = activityType.template
                .replace('{name}', user.name)
                .replace('{country}', user.country);
            
            // Fill in dynamic values
            if (text.includes('{amount}')) {
                const amount = (Math.random() * 500 + 10).toFixed(2);
                text = text.replace('{amount}', amount);
            }
            if (text.includes('{achievement}')) {
                const achievement = achievements[Math.floor(Math.random() * achievements.length)];
                text = text.replace('{achievement}', achievement);
            }
            if (text.includes('{level}')) {
                const level = Math.floor(Math.random() * 20) + 5;
                text = text.replace('{level}', level);
            }
            if (text.includes('{days}')) {
                const days = Math.floor(Math.random() * 50) + 7;
                text = text.replace('{days}', days);
            }

            return {
                user,
                text,
                icon: activityType.icon,
                type: activityType.type,
                time: 'Just now'
            };
        }

        addItem(activity) {
            const item = document.createElement('div');
            item.className = 'live-feed-item';
            item.innerHTML = `
                <div class="live-feed-avatar">${activity.user.initials}</div>
                <div class="live-feed-content">
                    <div class="live-feed-text">${activity.text}</div>
                    <div class="live-feed-time">${activity.time}</div>
                </div>
            `;

            this.container.appendChild(item);
            this.items.push(item);

            // Play sound for sales
            if (activity.type === 'sale' && window.NovamoSounds) {
                window.NovamoSounds.coin();
            }

            // Remove old items
            if (this.items.length > this.maxItems) {
                const oldItem = this.items.shift();
                oldItem.classList.add('exit');
                setTimeout(() => oldItem.remove(), 300);
            }

            // Auto-remove after 6 seconds
            setTimeout(() => {
                if (item.parentNode) {
                    item.classList.add('exit');
                    setTimeout(() => {
                        item.remove();
                        const index = this.items.indexOf(item);
                        if (index > -1) this.items.splice(index, 1);
                    }, 300);
                }
            }, 6000);
        }

        // Add custom activity
        addCustomActivity(text, initials = '🎯') {
            const item = document.createElement('div');
            item.className = 'live-feed-item';
            item.innerHTML = `
                <div class="live-feed-avatar">${initials}</div>
                <div class="live-feed-content">
                    <div class="live-feed-text">${text}</div>
                    <div class="live-feed-time">Just now</div>
                </div>
            `;

            this.container.appendChild(item);
            
            setTimeout(() => {
                item.classList.add('exit');
                setTimeout(() => item.remove(), 300);
            }, 5000);
        }

        toggle() {
            this.enabled = !this.enabled;
            if (this.enabled) {
                this.container.style.display = 'flex';
                this.start();
            } else {
                this.container.style.display = 'none';
                this.stop();
            }
            localStorage.setItem('novamo_live_feed', this.enabled ? 'true' : 'false');
            return this.enabled;
        }
    }

    // Initialize
    const liveFeed = new LiveFeed({
        enabled: localStorage.getItem('novamo_live_feed') !== 'false'
    });

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => liveFeed.init());
    } else {
        liveFeed.init();
    }

    // Export
    window.LiveFeed = liveFeed;

    console.log('📡 Novamo Live Feed initialized');

})();
