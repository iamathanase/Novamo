/**
 * Novamo Engagement System
 * Achievements, Notifications, Goals & Gamification
 */

// ============================================
// ACHIEVEMENT SYSTEM
// ============================================
const achievements = {
    // Earnings Achievements
    firstSale: { id: 'first-sale', name: 'First Blood', desc: 'Make your first sale', icon: '🎯', unlocked: true, date: '2025-12-15' },
    hundred: { id: 'hundred', name: 'Century Club', desc: 'Earn $100 in commissions', icon: '💯', unlocked: true, date: '2025-12-18' },
    thousand: { id: 'thousand', name: 'Grand Earner', desc: 'Earn $1,000 in commissions', icon: '💰', unlocked: true, date: '2025-12-22' },
    fiveK: { id: 'five-k', name: 'High Roller', desc: 'Earn $5,000 in commissions', icon: '🤑', unlocked: false, progress: 85 },
    tenK: { id: 'ten-k', name: 'Money Machine', desc: 'Earn $10,000 in commissions', icon: '🏆', unlocked: false, progress: 42 },
    
    // Activity Achievements
    firstLink: { id: 'first-link', name: 'Link Builder', desc: 'Create your first affiliate link', icon: '🔗', unlocked: true, date: '2025-12-10' },
    tenLinks: { id: 'ten-links', name: 'Link Master', desc: 'Create 10 affiliate links', icon: '⛓️', unlocked: true, date: '2025-12-20' },
    clickMagnet: { id: 'click-magnet', name: 'Click Magnet', desc: 'Get 1,000 clicks on your links', icon: '🧲', unlocked: true, date: '2025-12-25' },
    viralStar: { id: 'viral-star', name: 'Viral Star', desc: 'Get 10,000 clicks on your links', icon: '⭐', unlocked: true, date: '2025-12-27' },
    
    // Streak Achievements
    weekStreak: { id: 'week-streak', name: 'Week Warrior', desc: '7-day activity streak', icon: '🔥', unlocked: true, date: '2025-12-20' },
    monthStreak: { id: 'month-streak', name: 'Monthly Master', desc: '30-day activity streak', icon: '🌟', unlocked: false, progress: 73 },
    
    // Social Achievements  
    firstRefer: { id: 'first-refer', name: 'Networker', desc: 'Refer your first affiliate', icon: '👥', unlocked: false, progress: 0 },
    communityHelper: { id: 'community-helper', name: 'Helper', desc: 'Help 10 people in community', icon: '🤝', unlocked: true, date: '2025-12-26' },
    
    // Learning Achievements
    graduate: { id: 'graduate', name: 'Graduate', desc: 'Complete 5 academy courses', icon: '🎓', unlocked: false, progress: 60 },
    scholar: { id: 'scholar', name: 'Scholar', desc: 'Complete all academy courses', icon: '📚', unlocked: false, progress: 25 }
};

// ============================================
// NOTIFICATION SYSTEM
// ============================================
class NotificationSystem {
    constructor() {
        this.container = null;
        this.queue = [];
        this.isShowing = false;
        this.init();
    }

    init() {
        // Create notification container
        this.container = document.createElement('div');
        this.container.className = 'notification-container';
        this.container.innerHTML = '';
        document.body.appendChild(this.container);
        
        // Add styles
        this.addStyles();
    }
    
    addStyles() {
        if (document.getElementById('notification-styles')) return;
        const style = document.createElement('style');
        style.id = 'notification-styles';
        style.textContent = `
            .notification-container {
                position: fixed;
                top: 1rem;
                right: 1rem;
                z-index: 10000;
                display: flex;
                flex-direction: column;
                gap: 0.75rem;
                max-width: 380px;
            }
            .notification-toast {
                background: var(--card);
                border: 1px solid var(--border);
                border-radius: 1rem;
                padding: 1rem 1.25rem;
                display: flex;
                align-items: flex-start;
                gap: 1rem;
                box-shadow: 0 20px 40px rgba(0,0,0,0.3);
                animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
                backdrop-filter: blur(20px);
                cursor: pointer;
                transition: transform 0.2s, opacity 0.2s;
            }
            .notification-toast:hover { transform: translateX(-5px); }
            .notification-toast.hiding {
                animation: slideOut 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards;
            }
            @keyframes slideIn {
                from { transform: translateX(120%); opacity: 0; }
                to { transform: translateX(0); opacity: 1; }
            }
            @keyframes slideOut {
                from { transform: translateX(0); opacity: 1; }
                to { transform: translateX(120%); opacity: 0; }
            }
            .notification-icon {
                width: 44px;
                height: 44px;
                border-radius: 12px;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.5rem;
                flex-shrink: 0;
            }
            .notification-icon.sale { background: linear-gradient(135deg, #22c55e, #16a34a); }
            .notification-icon.click { background: linear-gradient(135deg, #3b82f6, #2563eb); }
            .notification-icon.achievement { background: linear-gradient(135deg, #f59e0b, #d97706); }
            .notification-icon.payout { background: linear-gradient(135deg, #a855f7, #9333ea); }
            .notification-icon.info { background: linear-gradient(135deg, #6b7280, #4b5563); }
            .notification-content { flex: 1; min-width: 0; }
            .notification-title {
                font-weight: 600;
                font-size: 0.95rem;
                color: var(--foreground);
                margin-bottom: 0.25rem;
            }
            .notification-message {
                font-size: 0.85rem;
                color: var(--muted-foreground);
                line-height: 1.4;
            }
            .notification-time {
                font-size: 0.7rem;
                color: var(--muted-foreground);
                margin-top: 0.35rem;
                opacity: 0.7;
            }
            .notification-close {
                background: none;
                border: none;
                color: var(--muted-foreground);
                cursor: pointer;
                padding: 0.25rem;
                opacity: 0.5;
                transition: opacity 0.2s;
            }
            .notification-close:hover { opacity: 1; }
        `;
        document.head.appendChild(style);
    }

    show(type, title, message, duration = 5000) {
        const toast = document.createElement('div');
        toast.className = 'notification-toast';
        toast.innerHTML = `
            <div class="notification-icon ${type}">${this.getIcon(type)}</div>
            <div class="notification-content">
                <div class="notification-title">${title}</div>
                <div class="notification-message">${message}</div>
                <div class="notification-time">Just now</div>
            </div>
            <button class="notification-close">✕</button>
        `;
        
        // Play sound for sales
        if (type === 'sale') this.playSound();
        
        // Add to container
        this.container.appendChild(toast);
        
        // Close handlers
        const close = () => {
            toast.classList.add('hiding');
            setTimeout(() => toast.remove(), 300);
        };
        toast.querySelector('.notification-close').onclick = close;
        toast.onclick = (e) => { if (e.target.className !== 'notification-close') close(); };
        
        // Auto dismiss
        if (duration > 0) setTimeout(close, duration);
        
        return toast;
    }
    
    getIcon(type) {
        const icons = {
            sale: '💰',
            click: '👆',
            achievement: '🏆',
            payout: '💳',
            info: 'ℹ️',
            streak: '🔥',
            level: '⬆️'
        };
        return icons[type] || '📢';
    }
    
    playSound() {
        // Create a simple "cha-ching" sound using Web Audio API
        try {
            const ctx = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = ctx.createOscillator();
            const gain = ctx.createGain();
            oscillator.connect(gain);
            gain.connect(ctx.destination);
            oscillator.frequency.setValueAtTime(800, ctx.currentTime);
            oscillator.frequency.setValueAtTime(1200, ctx.currentTime + 0.1);
            gain.gain.setValueAtTime(0.3, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
            oscillator.start(ctx.currentTime);
            oscillator.stop(ctx.currentTime + 0.3);
        } catch(e) {}
    }
}

// ============================================
// GOAL TRACKING SYSTEM
// ============================================
const goals = {
    daily: { target: 50, current: 32, label: 'Daily Earnings', unit: '$' },
    weekly: { target: 500, current: 385, label: 'Weekly Earnings', unit: '$' },
    monthly: { target: 3000, current: 2850, label: 'Monthly Earnings', unit: '$' },
    clicks: { target: 500, current: 423, label: 'Daily Clicks', unit: '' },
    conversions: { target: 20, current: 14, label: 'Weekly Conversions', unit: '' }
};

// ============================================
// STREAK SYSTEM
// ============================================
const streakData = {
    current: 22,
    longest: 45,
    lastActive: new Date().toISOString().split('T')[0],
    weekActivity: [true, true, true, false, true, true, true] // Last 7 days
};

// ============================================
// LEVEL SYSTEM
// ============================================
const levelSystem = {
    currentLevel: 'Gold',
    currentXP: 7500,
    nextLevelXP: 10000,
    levels: [
        { name: 'Bronze', minXP: 0, color: '#cd7f32', perks: ['Basic analytics', '5% commission'] },
        { name: 'Silver', minXP: 2500, color: '#c0c0c0', perks: ['Advanced analytics', '7% commission', 'Priority support'] },
        { name: 'Gold', minXP: 5000, color: '#ffd700', perks: ['Premium analytics', '10% commission', 'Priority support', 'Early access'] },
        { name: 'Platinum', minXP: 10000, color: '#e5e4e2', perks: ['All features', '12% commission', 'Dedicated manager', 'Exclusive programs'] },
        { name: 'Diamond', minXP: 25000, color: '#b9f2ff', perks: ['Everything', '15% commission', 'Custom deals', 'VIP events'] }
    ],
    getProgress() {
        const currentLevelData = this.levels.find(l => l.name === this.currentLevel);
        const nextLevel = this.levels[this.levels.indexOf(currentLevelData) + 1];
        if (!nextLevel) return 100;
        const progress = ((this.currentXP - currentLevelData.minXP) / (nextLevel.minXP - currentLevelData.minXP)) * 100;
        return Math.min(100, Math.max(0, progress));
    }
};

// ============================================
// LIVE SIMULATION (Demo purposes)
// ============================================
class LiveSimulator {
    constructor(notifications) {
        this.notifications = notifications;
        this.isRunning = false;
    }
    
    start() {
        if (this.isRunning) return;
        this.isRunning = true;
        this.simulate();
    }
    
    stop() {
        this.isRunning = false;
    }
    
    simulate() {
        if (!this.isRunning) return;
        
        const events = [
            { type: 'click', title: 'New Click!', message: 'Someone clicked your Amazon Holiday link', weight: 50 },
            { type: 'click', title: 'Link Activity', message: '3 new clicks on Jumia Tech Sale', weight: 30 },
            { type: 'sale', title: 'Cha-Ching! 💵', message: 'You earned $12.50 from Amazon Associates', weight: 10 },
            { type: 'sale', title: 'New Sale!', message: 'Commission of $8.00 from Hostinger', weight: 8 },
            { type: 'achievement', title: 'Achievement Unlocked!', message: 'You earned "Click Magnet" badge!', weight: 2 }
        ];
        
        // Weighted random selection
        const totalWeight = events.reduce((sum, e) => sum + e.weight, 0);
        let random = Math.random() * totalWeight;
        let selected = events[0];
        for (const event of events) {
            random -= event.weight;
            if (random <= 0) { selected = event; break; }
        }
        
        this.notifications.show(selected.type, selected.title, selected.message);
        
        // Random interval between 8-20 seconds
        const nextInterval = 8000 + Math.random() * 12000;
        setTimeout(() => this.simulate(), nextInterval);
    }
}

// ============================================
// CELEBRATION EFFECTS
// ============================================
class Celebrations {
    static confetti() {
        const colors = ['#a855f7', '#22c55e', '#3b82f6', '#f59e0b', '#ec4899'];
        const container = document.createElement('div');
        container.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;pointer-events:none;z-index:99999;overflow:hidden;';
        document.body.appendChild(container);
        
        for (let i = 0; i < 100; i++) {
            const confetti = document.createElement('div');
            confetti.style.cssText = `
                position:absolute;
                width:${5 + Math.random() * 10}px;
                height:${5 + Math.random() * 10}px;
                background:${colors[Math.floor(Math.random() * colors.length)]};
                left:${Math.random() * 100}%;
                top:-20px;
                border-radius:${Math.random() > 0.5 ? '50%' : '2px'};
                animation:confettiFall ${2 + Math.random() * 2}s linear forwards;
            `;
            container.appendChild(confetti);
        }
        
        if (!document.getElementById('confetti-style')) {
            const style = document.createElement('style');
            style.id = 'confetti-style';
            style.textContent = `
                @keyframes confettiFall {
                    to { transform: translateY(100vh) rotate(${360 + Math.random() * 360}deg); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => container.remove(), 4000);
    }
    
    static firework(x, y) {
        const colors = ['#a855f7', '#22c55e', '#3b82f6', '#f59e0b'];
        const container = document.createElement('div');
        container.style.cssText = `position:fixed;left:${x}px;top:${y}px;pointer-events:none;z-index:99999;`;
        document.body.appendChild(container);
        
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            const angle = (i / 20) * Math.PI * 2;
            const velocity = 50 + Math.random() * 50;
            particle.style.cssText = `
                position:absolute;
                width:6px;height:6px;
                background:${colors[Math.floor(Math.random() * colors.length)]};
                border-radius:50%;
                animation:fireworkParticle 0.8s ease-out forwards;
                --tx:${Math.cos(angle) * velocity}px;
                --ty:${Math.sin(angle) * velocity}px;
            `;
            container.appendChild(particle);
        }
        
        if (!document.getElementById('firework-style')) {
            const style = document.createElement('style');
            style.id = 'firework-style';
            style.textContent = `
                @keyframes fireworkParticle {
                    to { transform: translate(var(--tx), var(--ty)); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => container.remove(), 1000);
    }
}

// ============================================
// INITIALIZE ENGAGEMENT SYSTEM
// ============================================
let notificationSystem;
let liveSimulator;

document.addEventListener('DOMContentLoaded', () => {
    notificationSystem = new NotificationSystem();
    liveSimulator = new LiveSimulator(notificationSystem);
    
    // Start live simulation on dashboard pages
    if (window.location.pathname.includes('dashboard')) {
        setTimeout(() => {
            liveSimulator.start();
        }, 3000);
    }
});

// Export for use in other scripts
window.NovanoEngagement = {
    achievements,
    goals,
    streakData,
    levelSystem,
    notify: (type, title, msg) => notificationSystem?.show(type, title, msg),
    celebrate: Celebrations,
    startLive: () => liveSimulator?.start(),
    stopLive: () => liveSimulator?.stop()
};
