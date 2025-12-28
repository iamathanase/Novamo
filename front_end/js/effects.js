/**
 * Novamo Visual Effects & Micro-interactions
 * Premium animations, confetti, particles, and celebration effects
 */

(function() {
    'use strict';

    // =====================================================
    // CONFETTI CELEBRATION
    // =====================================================

    const Confetti = {
        colors: ['#8b5cf6', '#22c55e', '#f59e0b', '#3b82f6', '#ef4444', '#ec4899', '#06b6d4'],
        
        // Launch confetti explosion
        launch: function(options = {}) {
            const {
                particleCount = 100,
                spread = 70,
                startVelocity = 45,
                decay = 0.9,
                gravity = 1,
                origin = { x: 0.5, y: 0.5 },
                colors = this.colors
            } = options;

            const container = this._getContainer();
            
            for (let i = 0; i < particleCount; i++) {
                this._createParticle(container, {
                    x: origin.x * window.innerWidth,
                    y: origin.y * window.innerHeight,
                    color: colors[Math.floor(Math.random() * colors.length)],
                    velocity: startVelocity * (0.5 + Math.random() * 0.5),
                    angle: (90 - spread / 2) + Math.random() * spread,
                    decay,
                    gravity
                });
            }
        },

        // Cannon effect (shoots from sides)
        cannon: function(side = 'left') {
            const origin = side === 'left' 
                ? { x: 0, y: 0.7 } 
                : { x: 1, y: 0.7 };
            
            this.launch({
                particleCount: 50,
                spread: 55,
                origin,
                startVelocity: 55
            });
        },

        // Rain effect (falls from top)
        rain: function(duration = 3000) {
            const interval = setInterval(() => {
                this.launch({
                    particleCount: 5,
                    spread: 180,
                    origin: { x: Math.random(), y: -0.1 },
                    startVelocity: 10,
                    gravity: 0.5
                });
            }, 50);

            setTimeout(() => clearInterval(interval), duration);
        },

        // Fireworks effect
        fireworks: function() {
            const count = 5;
            for (let i = 0; i < count; i++) {
                setTimeout(() => {
                    this.launch({
                        particleCount: 80,
                        spread: 360,
                        origin: { 
                            x: 0.2 + Math.random() * 0.6, 
                            y: 0.3 + Math.random() * 0.3 
                        },
                        startVelocity: 30
                    });
                    if (window.NovamoSounds) {
                        window.NovamoSounds.pop();
                    }
                }, i * 300);
            }
        },

        _getContainer: function() {
            let container = document.getElementById('confetti-container');
            if (!container) {
                container = document.createElement('div');
                container.id = 'confetti-container';
                container.style.cssText = `
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 100%;
                    pointer-events: none;
                    z-index: 99999;
                    overflow: hidden;
                `;
                document.body.appendChild(container);
            }
            return container;
        },

        _createParticle: function(container, config) {
            const particle = document.createElement('div');
            const size = 8 + Math.random() * 8;
            const shapes = ['square', 'circle', 'triangle'];
            const shape = shapes[Math.floor(Math.random() * shapes.length)];
            
            let shapeStyle = '';
            if (shape === 'circle') {
                shapeStyle = 'border-radius: 50%;';
            } else if (shape === 'triangle') {
                shapeStyle = `
                    width: 0; height: 0;
                    border-left: ${size/2}px solid transparent;
                    border-right: ${size/2}px solid transparent;
                    border-bottom: ${size}px solid ${config.color};
                    background: transparent;
                `;
            }

            particle.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                background: ${shape !== 'triangle' ? config.color : 'transparent'};
                left: ${config.x}px;
                top: ${config.y}px;
                pointer-events: none;
                ${shapeStyle}
            `;

            container.appendChild(particle);

            // Animate
            const angleRad = config.angle * Math.PI / 180;
            let vx = Math.cos(angleRad) * config.velocity;
            let vy = -Math.sin(angleRad) * config.velocity;
            let x = config.x;
            let y = config.y;
            let rotation = Math.random() * 360;
            let rotationSpeed = (Math.random() - 0.5) * 20;
            let opacity = 1;

            const animate = () => {
                vx *= config.decay;
                vy *= config.decay;
                vy += config.gravity;
                x += vx;
                y += vy;
                rotation += rotationSpeed;
                opacity -= 0.01;

                particle.style.transform = `translate(${x - config.x}px, ${y - config.y}px) rotate(${rotation}deg)`;
                particle.style.opacity = opacity;

                if (opacity > 0 && y < window.innerHeight + 100) {
                    requestAnimationFrame(animate);
                } else {
                    particle.remove();
                }
            };

            requestAnimationFrame(animate);
        }
    };

    // =====================================================
    // PARTICLE EFFECTS
    // =====================================================

    const Particles = {
        // Sparkle effect around element
        sparkle: function(element) {
            const rect = element.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            for (let i = 0; i < 12; i++) {
                const particle = document.createElement('div');
                const angle = (i / 12) * Math.PI * 2;
                const distance = 30 + Math.random() * 20;
                
                particle.style.cssText = `
                    position: fixed;
                    width: 6px;
                    height: 6px;
                    background: #f59e0b;
                    border-radius: 50%;
                    left: ${centerX}px;
                    top: ${centerY}px;
                    pointer-events: none;
                    z-index: 99999;
                    box-shadow: 0 0 6px #f59e0b;
                `;
                
                document.body.appendChild(particle);

                const targetX = Math.cos(angle) * distance;
                const targetY = Math.sin(angle) * distance;

                particle.animate([
                    { transform: 'translate(-50%, -50%) scale(1)', opacity: 1 },
                    { transform: `translate(calc(-50% + ${targetX}px), calc(-50% + ${targetY}px)) scale(0)`, opacity: 0 }
                ], {
                    duration: 600,
                    easing: 'cubic-bezier(0, 0.5, 0.5, 1)'
                }).onfinish = () => particle.remove();
            }
        },

        // Rising particles (like bubbles)
        rise: function(element, count = 10) {
            const rect = element.getBoundingClientRect();
            
            for (let i = 0; i < count; i++) {
                setTimeout(() => {
                    const particle = document.createElement('div');
                    const x = rect.left + Math.random() * rect.width;
                    const size = 4 + Math.random() * 6;
                    
                    particle.style.cssText = `
                        position: fixed;
                        width: ${size}px;
                        height: ${size}px;
                        background: rgba(139, 92, 246, 0.6);
                        border-radius: 50%;
                        left: ${x}px;
                        top: ${rect.top}px;
                        pointer-events: none;
                        z-index: 99999;
                    `;
                    
                    document.body.appendChild(particle);

                    particle.animate([
                        { transform: 'translateY(0) scale(1)', opacity: 0.8 },
                        { transform: `translateY(-${50 + Math.random() * 50}px) scale(0.5)`, opacity: 0 }
                    ], {
                        duration: 1000 + Math.random() * 500,
                        easing: 'ease-out'
                    }).onfinish = () => particle.remove();
                }, i * 100);
            }
        },

        // Money rain effect
        moneyRain: function(duration = 2000) {
            const emojis = ['💰', '💵', '💸', '🤑', '💎'];
            const interval = setInterval(() => {
                const particle = document.createElement('div');
                particle.textContent = emojis[Math.floor(Math.random() * emojis.length)];
                particle.style.cssText = `
                    position: fixed;
                    left: ${Math.random() * 100}vw;
                    top: -30px;
                    font-size: ${20 + Math.random() * 20}px;
                    pointer-events: none;
                    z-index: 99999;
                `;
                document.body.appendChild(particle);

                particle.animate([
                    { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
                    { transform: `translateY(${window.innerHeight + 50}px) rotate(${Math.random() * 360}deg)`, opacity: 0.5 }
                ], {
                    duration: 2000 + Math.random() * 1000,
                    easing: 'linear'
                }).onfinish = () => particle.remove();
            }, 100);

            setTimeout(() => clearInterval(interval), duration);
        }
    };

    // =====================================================
    // MICRO-INTERACTIONS
    // =====================================================

    const Interactions = {
        // Ripple effect on click
        ripple: function(event) {
            const element = event.currentTarget;
            const rect = element.getBoundingClientRect();
            const ripple = document.createElement('span');
            
            const size = Math.max(rect.width, rect.height);
            const x = event.clientX - rect.left - size / 2;
            const y = event.clientY - rect.top - size / 2;
            
            ripple.style.cssText = `
                position: absolute;
                width: ${size}px;
                height: ${size}px;
                left: ${x}px;
                top: ${y}px;
                background: rgba(255, 255, 255, 0.3);
                border-radius: 50%;
                transform: scale(0);
                pointer-events: none;
            `;
            
            element.style.position = 'relative';
            element.style.overflow = 'hidden';
            element.appendChild(ripple);
            
            ripple.animate([
                { transform: 'scale(0)', opacity: 1 },
                { transform: 'scale(2)', opacity: 0 }
            ], {
                duration: 600,
                easing: 'ease-out'
            }).onfinish = () => ripple.remove();
        },

        // Bounce effect
        bounce: function(element) {
            element.animate([
                { transform: 'scale(1)' },
                { transform: 'scale(1.1)' },
                { transform: 'scale(0.95)' },
                { transform: 'scale(1.02)' },
                { transform: 'scale(1)' }
            ], {
                duration: 400,
                easing: 'ease-out'
            });
        },

        // Shake effect (for errors)
        shake: function(element) {
            element.animate([
                { transform: 'translateX(0)' },
                { transform: 'translateX(-10px)' },
                { transform: 'translateX(10px)' },
                { transform: 'translateX(-10px)' },
                { transform: 'translateX(10px)' },
                { transform: 'translateX(0)' }
            ], {
                duration: 400,
                easing: 'ease-out'
            });
        },

        // Pulse glow effect
        pulseGlow: function(element, color = '#8b5cf6') {
            const originalBoxShadow = element.style.boxShadow;
            
            element.animate([
                { boxShadow: `0 0 0 0 ${color}40` },
                { boxShadow: `0 0 0 15px ${color}00` }
            ], {
                duration: 600,
                iterations: 2
            }).onfinish = () => {
                element.style.boxShadow = originalBoxShadow;
            };
        },

        // Counter animation
        countUp: function(element, target, duration = 1000) {
            const start = parseInt(element.textContent) || 0;
            const startTime = performance.now();
            
            const animate = (currentTime) => {
                const elapsed = currentTime - startTime;
                const progress = Math.min(elapsed / duration, 1);
                
                // Easing function
                const easeOut = 1 - Math.pow(1 - progress, 3);
                const current = Math.floor(start + (target - start) * easeOut);
                
                element.textContent = current.toLocaleString();
                
                if (progress < 1) {
                    requestAnimationFrame(animate);
                }
            };
            
            requestAnimationFrame(animate);
        },

        // Typewriter effect
        typewriter: function(element, text, speed = 50) {
            element.textContent = '';
            let i = 0;
            
            const type = () => {
                if (i < text.length) {
                    element.textContent += text.charAt(i);
                    i++;
                    setTimeout(type, speed);
                }
            };
            
            type();
        }
    };

    // =====================================================
    // CELEBRATION PRESETS
    // =====================================================

    const Celebrations = {
        // First sale celebration
        firstSale: function() {
            if (window.NovamoSounds) window.NovamoSounds.success();
            Confetti.fireworks();
            Particles.moneyRain(3000);
            
            // Show celebration modal
            this._showCelebrationModal({
                emoji: '🎉',
                title: 'First Sale!',
                message: 'Congratulations! You just made your first commission!',
                confetti: true
            });
        },

        // Level up celebration
        levelUp: function(level) {
            if (window.NovamoSounds) window.NovamoSounds.levelUp();
            Confetti.cannon('left');
            setTimeout(() => Confetti.cannon('right'), 200);
            
            this._showCelebrationModal({
                emoji: '⬆️',
                title: `Level ${level}!`,
                message: `You've reached Level ${level}! Keep up the amazing work!`,
                confetti: false
            });
        },

        // Achievement unlocked
        achievement: function(name, description) {
            if (window.NovamoSounds) window.NovamoSounds.levelUp();
            Confetti.launch({ particleCount: 50 });
            
            this._showCelebrationModal({
                emoji: '🏆',
                title: 'Achievement Unlocked!',
                message: `${name}: ${description}`,
                confetti: false
            });
        },

        // Milestone reached
        milestone: function(amount) {
            if (window.NovamoSounds) window.NovamoSounds.success();
            Confetti.rain(2000);
            Particles.moneyRain(2000);
            
            this._showCelebrationModal({
                emoji: '💰',
                title: 'Milestone Reached!',
                message: `You've earned $${amount.toLocaleString()} in total commissions!`,
                confetti: false
            });
        },

        // Streak milestone
        streak: function(days) {
            if (window.NovamoSounds) window.NovamoSounds.streak();
            Confetti.launch({ particleCount: 30, colors: ['#f59e0b', '#fbbf24', '#fcd34d'] });
            
            this._showCelebrationModal({
                emoji: '🔥',
                title: `${days} Day Streak!`,
                message: `You're on fire! ${days} days of consistent activity!`,
                confetti: false
            });
        },

        _showCelebrationModal: function(config) {
            const modal = document.createElement('div');
            modal.className = 'celebration-modal';
            modal.innerHTML = `
                <div class="celebration-content">
                    <div class="celebration-emoji">${config.emoji}</div>
                    <h2 class="celebration-title">${config.title}</h2>
                    <p class="celebration-message">${config.message}</p>
                    <button class="celebration-btn" onclick="this.closest('.celebration-modal').remove()">
                        Awesome! 🎊
                    </button>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            // Animate in
            requestAnimationFrame(() => modal.classList.add('show'));
            
            // Auto close after 5 seconds
            setTimeout(() => {
                modal.classList.remove('show');
                setTimeout(() => modal.remove(), 300);
            }, 5000);
        }
    };

    // =====================================================
    // AUTO-ATTACH INTERACTIONS
    // =====================================================

    function attachInteractions() {
        // Add ripple to buttons
        document.querySelectorAll('.btn, button').forEach(btn => {
            if (!btn.dataset.noRipple) {
                btn.addEventListener('click', Interactions.ripple);
            }
        });

        // Add click sound to interactive elements
        document.querySelectorAll('.btn, button, .sidebar-link, .nav-link').forEach(el => {
            el.addEventListener('click', () => {
                if (window.NovamoSounds && !el.dataset.noSound) {
                    window.NovamoSounds.click();
                }
            });
        });
    }

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', attachInteractions);
    } else {
        attachInteractions();
    }

    // Export globally
    window.Confetti = Confetti;
    window.Particles = Particles;
    window.Interactions = Interactions;
    window.Celebrations = Celebrations;

    console.log('✨ Novamo Effects System initialized');

})();
