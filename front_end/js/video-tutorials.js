/**
 * Novamo Video Tutorials
 * Embedded learning content with progress tracking
 */

(function() {
    'use strict';

    class VideoTutorials {
        constructor() {
            this.tutorials = [];
            this.progress = {};
            this.currentVideo = null;
        }

        // Initialize
        init() {
            this.loadProgress();
            this.setupTutorials();
            this.addContextualHelp();
            console.log('🎬 Novamo Video Tutorials initialized');
        }

        // Load progress from storage
        loadProgress() {
            try {
                this.progress = JSON.parse(localStorage.getItem('novamo_video_progress') || '{}');
            } catch {
                this.progress = {};
            }
        }

        // Save progress
        saveProgress() {
            localStorage.setItem('novamo_video_progress', JSON.stringify(this.progress));
        }

        // Tutorial library
        getTutorials() {
            return [
                {
                    id: 'getting-started',
                    title: 'Getting Started with Novamo',
                    description: 'Learn the basics of affiliate marketing',
                    duration: '5:30',
                    thumbnail: 'images/Novamo.png',
                    category: 'basics',
                    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
                },
                {
                    id: 'create-links',
                    title: 'Creating Your First Affiliate Link',
                    description: 'Step-by-step guide to creating links',
                    duration: '3:45',
                    thumbnail: 'images/Novamo.png',
                    category: 'basics',
                    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
                },
                {
                    id: 'analytics-deep-dive',
                    title: 'Understanding Your Analytics',
                    description: 'Master your performance metrics',
                    duration: '8:20',
                    thumbnail: 'images/Novamo.png',
                    category: 'advanced',
                    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
                },
                {
                    id: 'maximize-earnings',
                    title: 'Maximize Your Earnings',
                    description: 'Pro tips for higher conversions',
                    duration: '12:15',
                    thumbnail: 'images/Novamo.png',
                    category: 'advanced',
                    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
                },
                {
                    id: 'social-promotion',
                    title: 'Social Media Promotion',
                    description: 'Grow your audience on social platforms',
                    duration: '10:00',
                    thumbnail: 'images/Novamo.png',
                    category: 'marketing',
                    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
                },
                {
                    id: 'seo-basics',
                    title: 'SEO for Affiliates',
                    description: 'Rank higher and get organic traffic',
                    duration: '15:30',
                    thumbnail: 'images/Novamo.png',
                    category: 'marketing',
                    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ'
                }
            ];
        }

        // Setup tutorials on academy page
        setupTutorials() {
            const container = document.querySelector('.tutorials-grid, .academy-content, #tutorials-container');
            if (!container) return;

            this.tutorials = this.getTutorials();
            this.renderTutorials(container);
        }

        // Render tutorials grid
        renderTutorials(container) {
            container.innerHTML = `
                <div class="tutorials-header">
                    <h2>Video Tutorials</h2>
                    <div class="tutorials-filter">
                        <button class="filter-btn active" data-filter="all">All</button>
                        <button class="filter-btn" data-filter="basics">Basics</button>
                        <button class="filter-btn" data-filter="advanced">Advanced</button>
                        <button class="filter-btn" data-filter="marketing">Marketing</button>
                    </div>
                </div>
                <div class="tutorials-grid">
                    ${this.tutorials.map(t => this.renderTutorialCard(t)).join('')}
                </div>
            `;

            // Setup filter buttons
            container.querySelectorAll('.filter-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    container.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                    btn.classList.add('active');
                    this.filterTutorials(btn.dataset.filter);
                });
            });

            // Setup play buttons
            container.querySelectorAll('.tutorial-play-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const id = btn.closest('.tutorial-card').dataset.id;
                    this.playTutorial(id);
                });
            });
        }

        // Render single tutorial card
        renderTutorialCard(tutorial) {
            const watched = this.progress[tutorial.id]?.completed || false;
            const watchedPercent = this.progress[tutorial.id]?.percent || 0;

            return `
                <div class="tutorial-card" data-id="${tutorial.id}" data-category="${tutorial.category}">
                    <div class="tutorial-thumbnail">
                        <img src="${tutorial.thumbnail}" alt="${tutorial.title}">
                        <div class="tutorial-overlay">
                            <button class="tutorial-play-btn">
                                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
                                    <polygon points="5 3 19 12 5 21 5 3"/>
                                </svg>
                            </button>
                        </div>
                        <span class="tutorial-duration">${tutorial.duration}</span>
                        ${watched ? '<span class="tutorial-watched">✓ Watched</span>' : ''}
                        ${watchedPercent > 0 && !watched ? `
                            <div class="tutorial-progress-bar">
                                <div class="tutorial-progress-fill" style="width: ${watchedPercent}%"></div>
                            </div>
                        ` : ''}
                    </div>
                    <div class="tutorial-info">
                        <h3 class="tutorial-title">${tutorial.title}</h3>
                        <p class="tutorial-description">${tutorial.description}</p>
                        <span class="tutorial-category">${tutorial.category}</span>
                    </div>
                </div>
            `;
        }

        // Filter tutorials
        filterTutorials(category) {
            document.querySelectorAll('.tutorial-card').forEach(card => {
                if (category === 'all' || card.dataset.category === category) {
                    card.style.display = '';
                    card.style.animation = 'fadeIn 0.3s ease';
                } else {
                    card.style.display = 'none';
                }
            });
        }

        // Play tutorial
        playTutorial(id) {
            const tutorial = this.tutorials.find(t => t.id === id);
            if (!tutorial) return;

            this.currentVideo = tutorial;

            const modal = document.createElement('div');
            modal.className = 'video-modal';
            modal.id = 'video-modal';
            modal.innerHTML = `
                <div class="video-modal-content">
                    <div class="video-modal-header">
                        <h3>${tutorial.title}</h3>
                        <button class="video-modal-close" onclick="VideoTutorials.closeVideo()">
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="18" y1="6" x2="6" y2="18"/>
                                <line x1="6" y1="6" x2="18" y2="18"/>
                            </svg>
                        </button>
                    </div>
                    <div class="video-container">
                        <iframe 
                            src="${tutorial.videoUrl}?autoplay=1&rel=0" 
                            frameborder="0" 
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                            allowfullscreen>
                        </iframe>
                    </div>
                    <div class="video-modal-footer">
                        <div class="video-info">
                            <p>${tutorial.description}</p>
                            <span class="video-duration">Duration: ${tutorial.duration}</span>
                        </div>
                        <div class="video-actions">
                            <button class="video-action-btn" onclick="VideoTutorials.markComplete('${id}')">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <polyline points="20 6 9 17 4 12"/>
                                </svg>
                                Mark as Complete
                            </button>
                            <button class="video-action-btn" onclick="VideoTutorials.shareVideo('${id}')">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <circle cx="18" cy="5" r="3"/>
                                    <circle cx="6" cy="12" r="3"/>
                                    <circle cx="18" cy="19" r="3"/>
                                    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                                    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                                </svg>
                                Share
                            </button>
                        </div>
                    </div>
                </div>
            `;

            document.body.appendChild(modal);

            // Animate in
            requestAnimationFrame(() => {
                modal.classList.add('show');
            });

            // Track view
            this.trackView(id);

            // Play sound
            if (window.NovamoSounds) {
                window.NovamoSounds.click();
            }
        }

        // Close video modal
        closeVideo() {
            const modal = document.getElementById('video-modal');
            if (modal) {
                modal.classList.remove('show');
                setTimeout(() => modal.remove(), 300);
            }
            this.currentVideo = null;
        }

        // Track video view
        trackView(id) {
            if (!this.progress[id]) {
                this.progress[id] = { views: 0, percent: 0, completed: false };
            }
            this.progress[id].views++;
            this.progress[id].lastViewed = Date.now();
            this.saveProgress();
        }

        // Mark video as complete
        markComplete(id) {
            if (!this.progress[id]) {
                this.progress[id] = { views: 1, percent: 100, completed: true };
            } else {
                this.progress[id].completed = true;
                this.progress[id].percent = 100;
            }
            this.saveProgress();

            // Update UI
            const card = document.querySelector(`.tutorial-card[data-id="${id}"]`);
            if (card) {
                const thumbnail = card.querySelector('.tutorial-thumbnail');
                if (!thumbnail.querySelector('.tutorial-watched')) {
                    const badge = document.createElement('span');
                    badge.className = 'tutorial-watched';
                    badge.textContent = '✓ Watched';
                    thumbnail.appendChild(badge);
                }
            }

            // Play success sound
            if (window.NovamoSounds) {
                window.NovamoSounds.success();
            }

            if (window.showToast) {
                window.showToast('Tutorial marked as complete! 🎉', 'success');
            }

            // Award XP
            if (window.showToast) {
                setTimeout(() => {
                    window.showToast('+50 XP earned!', 'info');
                }, 1000);
            }
        }

        // Share video
        shareVideo(id) {
            const tutorial = this.tutorials.find(t => t.id === id);
            if (!tutorial) return;

            const shareData = {
                title: tutorial.title,
                text: `Check out this tutorial: ${tutorial.title}`,
                url: window.location.href
            };

            if (navigator.share) {
                navigator.share(shareData);
            } else {
                // Copy link
                navigator.clipboard.writeText(window.location.href);
                if (window.showToast) {
                    window.showToast('Link copied to clipboard!', 'success');
                }
            }
        }

        // Add contextual help videos
        addContextualHelp() {
            // Add help buttons to relevant sections
            const helpMappings = {
                '.stats-cards': 'analytics-deep-dive',
                '.programs-list': 'create-links',
                '.wallet-section': 'maximize-earnings',
                '.links-section': 'create-links'
            };

            Object.entries(helpMappings).forEach(([selector, videoId]) => {
                const element = document.querySelector(selector);
                if (element && !element.querySelector('.contextual-help-btn')) {
                    const btn = document.createElement('button');
                    btn.className = 'contextual-help-btn';
                    btn.innerHTML = `
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"/>
                            <polygon points="10 8 16 12 10 16 10 8" fill="currentColor"/>
                        </svg>
                        <span>Watch Tutorial</span>
                    `;
                    btn.title = 'Watch related tutorial';
                    btn.addEventListener('click', () => this.playTutorial(videoId));
                    
                    element.style.position = 'relative';
                    element.appendChild(btn);
                }
            });
        }

        // Get learning stats
        getStats() {
            const completed = Object.values(this.progress).filter(p => p.completed).length;
            const total = this.tutorials.length;
            const totalViews = Object.values(this.progress).reduce((sum, p) => sum + (p.views || 0), 0);

            return {
                completed,
                total,
                percent: Math.round((completed / total) * 100),
                totalViews
            };
        }
    }

    // Initialize
    const videoTutorials = new VideoTutorials();
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => videoTutorials.init());
    } else {
        videoTutorials.init();
    }

    // Export
    window.VideoTutorials = videoTutorials;

})();
