/**
 * Novamo AR Features
 * Augmented Reality link previews and product visualization
 */

(function() {
    'use strict';

    class NovamoAR {
        constructor() {
            this.isSupported = false;
            this.activePreview = null;
        }

        // Check AR support
        checkSupport() {
            // Check for WebXR AR support
            if ('xr' in navigator) {
                navigator.xr.isSessionSupported('immersive-ar').then(supported => {
                    this.isSupported = supported;
                }).catch(() => {
                    this.isSupported = false;
                });
            }
            
            // Also support basic AR-like previews on all devices
            return true;
        }

        // Initialize
        init() {
            this.checkSupport();
            this.setupLinkPreviews();
            this.setupProductPreviews();
            console.log('🔮 Novamo AR initialized');
        }

        // Setup link hover previews
        setupLinkPreviews() {
            // Add preview on affiliate link hover
            document.addEventListener('mouseover', (e) => {
                const link = e.target.closest('.affiliate-link, .program-link, [data-ar-preview]');
                if (link && !this.activePreview) {
                    this.showLinkPreview(link, e);
                }
            });

            document.addEventListener('mouseout', (e) => {
                const link = e.target.closest('.affiliate-link, .program-link, [data-ar-preview]');
                if (link) {
                    this.hideLinkPreview();
                }
            });
        }

        // Show link preview
        showLinkPreview(link, event) {
            const url = link.href || link.dataset.url;
            const title = link.dataset.title || link.textContent.trim();
            const image = link.dataset.image || 'images/Novamo.png';
            const commission = link.dataset.commission || '10%';

            const preview = document.createElement('div');
            preview.className = 'ar-link-preview';
            preview.id = 'ar-preview';
            preview.innerHTML = `
                <div class="ar-preview-card">
                    <div class="ar-preview-glow"></div>
                    <div class="ar-preview-image">
                        <img src="${image}" alt="${title}" onerror="this.src='images/Novamo.png'">
                        <div class="ar-preview-badge">
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>
                            </svg>
                            ${commission} commission
                        </div>
                    </div>
                    <div class="ar-preview-content">
                        <h4>${title}</h4>
                        <p class="ar-preview-url">${this.formatUrl(url)}</p>
                        <div class="ar-preview-stats">
                            <span><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg> 2.4k clicks</span>
                            <span><svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/></svg> 156 conversions</span>
                        </div>
                    </div>
                    <div class="ar-preview-3d-indicator">
                        <div class="ar-cube">
                            <div class="ar-cube-face front"></div>
                            <div class="ar-cube-face back"></div>
                            <div class="ar-cube-face right"></div>
                            <div class="ar-cube-face left"></div>
                            <div class="ar-cube-face top"></div>
                            <div class="ar-cube-face bottom"></div>
                        </div>
                    </div>
                </div>
            `;

            // Position preview
            const rect = link.getBoundingClientRect();
            preview.style.left = `${rect.left + rect.width / 2}px`;
            preview.style.top = `${rect.top - 10}px`;

            document.body.appendChild(preview);
            this.activePreview = preview;

            // Animate in
            requestAnimationFrame(() => {
                preview.classList.add('show');
            });

            // Play sound
            if (window.NovamoSounds) {
                window.NovamoSounds.whoosh();
            }
        }

        // Hide link preview
        hideLinkPreview() {
            if (this.activePreview) {
                this.activePreview.classList.remove('show');
                setTimeout(() => {
                    if (this.activePreview) {
                        this.activePreview.remove();
                        this.activePreview = null;
                    }
                }, 300);
            }
        }

        // Format URL for display
        formatUrl(url) {
            try {
                const parsed = new URL(url);
                return parsed.hostname;
            } catch {
                return url?.substring(0, 30) || 'Link';
            }
        }

        // Setup product 3D previews
        setupProductPreviews() {
            // Add 3D preview button to product cards
            document.querySelectorAll('.program-item, .product-card').forEach(card => {
                if (card.querySelector('.ar-view-btn')) return;

                const btn = document.createElement('button');
                btn.className = 'ar-view-btn';
                btn.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                        <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
                        <line x1="12" y1="22.08" x2="12" y2="12"/>
                    </svg>
                    <span>AR View</span>
                `;
                btn.title = 'View in AR';
                btn.addEventListener('click', (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    this.showProductAR(card);
                });

                card.style.position = 'relative';
                card.appendChild(btn);
            });
        }

        // Show product AR view
        showProductAR(card) {
            const name = card.querySelector('.program-name, .product-name')?.textContent || 'Product';
            const image = card.querySelector('img')?.src || 'images/Novamo.png';
            const logo = card.querySelector('.program-logo')?.textContent || name.substring(0, 2);

            const modal = document.createElement('div');
            modal.className = 'ar-modal';
            modal.id = 'ar-modal';
            modal.innerHTML = `
                <div class="ar-modal-content">
                    <button class="ar-modal-close" onclick="NovamoAR.closeARModal()">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <line x1="18" y1="6" x2="6" y2="18"/>
                            <line x1="6" y1="6" x2="18" y2="18"/>
                        </svg>
                    </button>
                    <div class="ar-scene">
                        <div class="ar-grid"></div>
                        <div class="ar-product-3d">
                            <div class="ar-product-box">
                                <div class="ar-box-face front">
                                    <div class="ar-product-logo">${logo}</div>
                                </div>
                                <div class="ar-box-face back">
                                    <div class="ar-product-logo">${logo}</div>
                                </div>
                                <div class="ar-box-face right">
                                    <span>Novamo</span>
                                </div>
                                <div class="ar-box-face left">
                                    <span>Partner</span>
                                </div>
                                <div class="ar-box-face top"></div>
                                <div class="ar-box-face bottom"></div>
                            </div>
                            <div class="ar-shadow"></div>
                        </div>
                        <div class="ar-particles">
                            ${Array(20).fill().map(() => '<div class="ar-particle"></div>').join('')}
                        </div>
                    </div>
                    <div class="ar-controls">
                        <h3>${name}</h3>
                        <p>Drag to rotate • Pinch to zoom</p>
                        <div class="ar-control-buttons">
                            <button class="ar-control-btn" onclick="NovamoAR.rotateProduct('left')">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="15 18 9 12 15 6"/>
                                </svg>
                            </button>
                            <button class="ar-control-btn" onclick="NovamoAR.resetRotation()">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
                                    <path d="M3 3v5h5"/>
                                </svg>
                            </button>
                            <button class="ar-control-btn" onclick="NovamoAR.rotateProduct('right')">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="9 18 15 12 9 6"/>
                                </svg>
                            </button>
                        </div>
                        ${this.isSupported ? `
                        <button class="ar-launch-btn" onclick="NovamoAR.launchFullAR()">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/>
                            </svg>
                            Launch Full AR Experience
                        </button>
                        ` : ''}
                    </div>
                </div>
            `;

            document.body.appendChild(modal);
            this.currentRotation = 0;

            // Animate in
            requestAnimationFrame(() => {
                modal.classList.add('show');
            });

            // Play sound
            if (window.NovamoSounds) {
                window.NovamoSounds.whoosh();
            }

            // Setup drag rotation
            this.setupDragRotation();
        }

        // Setup drag rotation for 3D product
        setupDragRotation() {
            const product = document.querySelector('.ar-product-box');
            if (!product) return;

            let isDragging = false;
            let startX = 0;

            const onStart = (e) => {
                isDragging = true;
                startX = e.clientX || e.touches?.[0]?.clientX || 0;
            };

            const onMove = (e) => {
                if (!isDragging) return;
                const currentX = e.clientX || e.touches?.[0]?.clientX || 0;
                const diff = currentX - startX;
                this.currentRotation += diff * 0.5;
                product.style.transform = `rotateY(${this.currentRotation}deg)`;
                startX = currentX;
            };

            const onEnd = () => {
                isDragging = false;
            };

            product.addEventListener('mousedown', onStart);
            product.addEventListener('touchstart', onStart);
            document.addEventListener('mousemove', onMove);
            document.addEventListener('touchmove', onMove);
            document.addEventListener('mouseup', onEnd);
            document.addEventListener('touchend', onEnd);
        }

        // Rotate product
        rotateProduct(direction) {
            const product = document.querySelector('.ar-product-box');
            if (!product) return;

            this.currentRotation += direction === 'left' ? -45 : 45;
            product.style.transform = `rotateY(${this.currentRotation}deg)`;

            if (window.Haptics) {
                window.Haptics.light();
            }
        }

        // Reset rotation
        resetRotation() {
            const product = document.querySelector('.ar-product-box');
            if (!product) return;

            this.currentRotation = 0;
            product.style.transform = `rotateY(0deg)`;

            if (window.Haptics) {
                window.Haptics.medium();
            }
        }

        // Close AR modal
        closeARModal() {
            const modal = document.getElementById('ar-modal');
            if (modal) {
                modal.classList.remove('show');
                setTimeout(() => modal.remove(), 300);
            }
        }

        // Launch full AR (WebXR)
        async launchFullAR() {
            if (!this.isSupported) {
                if (window.showToast) {
                    window.showToast('Full AR not supported on this device', 'info');
                }
                return;
            }

            try {
                const session = await navigator.xr.requestSession('immersive-ar', {
                    requiredFeatures: ['hit-test', 'local-floor']
                });

                if (window.showToast) {
                    window.showToast('AR session started!', 'success');
                }

                // Handle AR session...
                session.addEventListener('end', () => {
                    if (window.showToast) {
                        window.showToast('AR session ended', 'info');
                    }
                });
            } catch (error) {
                console.error('AR launch error:', error);
                if (window.showToast) {
                    window.showToast('Could not start AR session', 'error');
                }
            }
        }
    }

    // Initialize
    const novamoAR = new NovamoAR();
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => novamoAR.init());
    } else {
        novamoAR.init();
    }

    // Export
    window.NovamoAR = novamoAR;

})();
