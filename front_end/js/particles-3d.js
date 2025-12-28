/**
 * Novamo 3D Particle Effects
 * WebGL-powered particle animations using Canvas
 * Lightweight alternative to Three.js for performance
 */

(function() {
    'use strict';

    class Particles3D {
        constructor(options = {}) {
            this.canvas = null;
            this.ctx = null;
            this.particles = [];
            this.animationId = null;
            this.isRunning = false;
            
            this.options = {
                particleCount: options.particleCount || 100,
                color: options.color || '#8b5cf6',
                maxSize: options.maxSize || 4,
                minSize: options.minSize || 1,
                speed: options.speed || 1,
                connectDistance: options.connectDistance || 150,
                mouseInteraction: options.mouseInteraction !== false,
                ...options
            };

            this.mouse = { x: null, y: null, radius: 150 };
        }

        init(containerId = 'particles-container') {
            // Create canvas
            this.canvas = document.createElement('canvas');
            this.canvas.id = 'particles-canvas';
            this.canvas.style.cssText = `
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                pointer-events: none;
                z-index: -1;
                opacity: 0.6;
            `;
            
            const container = document.getElementById(containerId) || document.body;
            container.insertBefore(this.canvas, container.firstChild);

            this.ctx = this.canvas.getContext('2d');
            this.resize();

            // Event listeners
            window.addEventListener('resize', () => this.resize());
            
            if (this.options.mouseInteraction) {
                window.addEventListener('mousemove', (e) => {
                    this.mouse.x = e.clientX;
                    this.mouse.y = e.clientY;
                });
                
                window.addEventListener('mouseout', () => {
                    this.mouse.x = null;
                    this.mouse.y = null;
                });
            }

            // Create particles
            this.createParticles();
            
            return this;
        }

        resize() {
            this.canvas.width = window.innerWidth;
            this.canvas.height = window.innerHeight;
        }

        createParticles() {
            this.particles = [];
            
            for (let i = 0; i < this.options.particleCount; i++) {
                this.particles.push({
                    x: Math.random() * this.canvas.width,
                    y: Math.random() * this.canvas.height,
                    z: Math.random() * 1000, // Depth for 3D effect
                    vx: (Math.random() - 0.5) * this.options.speed,
                    vy: (Math.random() - 0.5) * this.options.speed,
                    vz: (Math.random() - 0.5) * this.options.speed * 0.5,
                    size: Math.random() * (this.options.maxSize - this.options.minSize) + this.options.minSize,
                    color: this.options.color,
                    alpha: Math.random() * 0.5 + 0.5
                });
            }
        }

        start() {
            if (this.isRunning) return;
            this.isRunning = true;
            this.animate();
        }

        stop() {
            this.isRunning = false;
            if (this.animationId) {
                cancelAnimationFrame(this.animationId);
            }
        }

        animate() {
            if (!this.isRunning) return;

            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

            // Update and draw particles
            this.particles.forEach((p, i) => {
                // Update position
                p.x += p.vx;
                p.y += p.vy;
                p.z += p.vz;

                // Boundary check with wrap-around
                if (p.x < 0) p.x = this.canvas.width;
                if (p.x > this.canvas.width) p.x = 0;
                if (p.y < 0) p.y = this.canvas.height;
                if (p.y > this.canvas.height) p.y = 0;
                if (p.z < 0) p.z = 1000;
                if (p.z > 1000) p.z = 0;

                // Mouse interaction
                if (this.mouse.x !== null && this.mouse.y !== null) {
                    const dx = this.mouse.x - p.x;
                    const dy = this.mouse.y - p.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    
                    if (dist < this.mouse.radius) {
                        const force = (this.mouse.radius - dist) / this.mouse.radius;
                        p.x -= dx * force * 0.02;
                        p.y -= dy * force * 0.02;
                    }
                }

                // Calculate 3D projection
                const scale = 1000 / (1000 + p.z);
                const projX = p.x * scale + (this.canvas.width / 2) * (1 - scale);
                const projY = p.y * scale + (this.canvas.height / 2) * (1 - scale);
                const projSize = p.size * scale;

                // Draw particle
                this.ctx.beginPath();
                this.ctx.arc(projX, projY, projSize, 0, Math.PI * 2);
                this.ctx.fillStyle = this.hexToRgba(p.color, p.alpha * scale);
                this.ctx.fill();

                // Connect nearby particles
                for (let j = i + 1; j < this.particles.length; j++) {
                    const p2 = this.particles[j];
                    const dx = p.x - p2.x;
                    const dy = p.y - p2.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);

                    if (dist < this.options.connectDistance) {
                        const scale2 = 1000 / (1000 + p2.z);
                        const projX2 = p2.x * scale2 + (this.canvas.width / 2) * (1 - scale2);
                        const projY2 = p2.y * scale2 + (this.canvas.height / 2) * (1 - scale2);
                        
                        const opacity = (1 - dist / this.options.connectDistance) * 0.3 * scale * scale2;
                        
                        this.ctx.beginPath();
                        this.ctx.moveTo(projX, projY);
                        this.ctx.lineTo(projX2, projY2);
                        this.ctx.strokeStyle = this.hexToRgba(p.color, opacity);
                        this.ctx.lineWidth = 0.5;
                        this.ctx.stroke();
                    }
                }
            });

            this.animationId = requestAnimationFrame(() => this.animate());
        }

        hexToRgba(hex, alpha) {
            const r = parseInt(hex.slice(1, 3), 16);
            const g = parseInt(hex.slice(3, 5), 16);
            const b = parseInt(hex.slice(5, 7), 16);
            return `rgba(${r}, ${g}, ${b}, ${alpha})`;
        }

        // Burst effect at position
        burst(x, y, count = 30, color = '#22c55e') {
            for (let i = 0; i < count; i++) {
                const angle = (Math.PI * 2 / count) * i;
                const speed = 2 + Math.random() * 3;
                
                this.particles.push({
                    x: x,
                    y: y,
                    z: 500,
                    vx: Math.cos(angle) * speed,
                    vy: Math.sin(angle) * speed,
                    vz: (Math.random() - 0.5) * 2,
                    size: 3 + Math.random() * 3,
                    color: color,
                    alpha: 1,
                    life: 60 // frames
                });
            }
        }

        // Vortex effect
        vortex(x, y, duration = 2000) {
            const startTime = Date.now();
            
            const animate = () => {
                const elapsed = Date.now() - startTime;
                if (elapsed > duration) return;

                this.particles.forEach(p => {
                    const dx = x - p.x;
                    const dy = y - p.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    
                    if (dist < 300) {
                        const angle = Math.atan2(dy, dx);
                        const force = (300 - dist) / 300 * 0.1;
                        p.vx += Math.cos(angle + Math.PI / 2) * force;
                        p.vy += Math.sin(angle + Math.PI / 2) * force;
                    }
                });

                requestAnimationFrame(animate);
            };
            
            animate();
        }

        // Wave effect
        wave() {
            let offset = 0;
            const animate = () => {
                this.particles.forEach((p, i) => {
                    p.y += Math.sin((p.x + offset) * 0.01) * 0.5;
                });
                offset += 2;
                
                if (offset < 500) {
                    requestAnimationFrame(animate);
                }
            };
            animate();
        }

        // Change color theme
        setColor(color) {
            this.options.color = color;
            this.particles.forEach(p => p.color = color);
        }

        // Destroy
        destroy() {
            this.stop();
            if (this.canvas && this.canvas.parentNode) {
                this.canvas.parentNode.removeChild(this.canvas);
            }
        }
    }

    // Preset configurations
    const Presets = {
        default: {
            particleCount: 80,
            color: '#8b5cf6',
            connectDistance: 120
        },
        dense: {
            particleCount: 150,
            color: '#8b5cf6',
            connectDistance: 100
        },
        sparse: {
            particleCount: 40,
            color: '#8b5cf6',
            connectDistance: 180
        },
        gold: {
            particleCount: 60,
            color: '#f59e0b',
            connectDistance: 140
        },
        matrix: {
            particleCount: 100,
            color: '#22c55e',
            connectDistance: 80,
            speed: 2
        }
    };

    // Auto-initialize on dashboard pages
    let particles3D = null;

    function initParticles() {
        // Only on dashboard pages and if not on mobile (performance)
        if (!window.location.pathname.includes('dashboard')) return;
        if (window.innerWidth < 768) return;
        
        // Check user preference
        if (localStorage.getItem('novamo_particles_disabled') === 'true') return;

        particles3D = new Particles3D(Presets.default);
        particles3D.init();
        particles3D.start();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initParticles);
    } else {
        initParticles();
    }

    // Export
    window.Particles3D = Particles3D;
    window.Particles3DPresets = Presets;
    window.particles3D = particles3D;

    console.log('🌟 Novamo 3D Particles initialized');

})();
