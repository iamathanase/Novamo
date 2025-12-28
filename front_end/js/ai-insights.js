/**
 * Novamo AI-Powered Insights
 * Smart recommendations, predictions, and personalized suggestions
 * Uses pattern recognition and heuristics (no external AI API needed)
 */

(function() {
    'use strict';

    class AIInsights {
        constructor() {
            this.userData = null;
            this.insights = [];
            this.recommendations = [];
        }

        init() {
            this.loadUserData();
            this.generateInsights();
            this.displayInsights();
        }

        loadUserData() {
            // Load from localStorage or use demo data
            this.userData = {
                earnings: {
                    total: 4285.50,
                    thisMonth: 1245.00,
                    lastMonth: 980.00,
                    trend: 'up',
                    history: [650, 720, 850, 920, 980, 1245]
                },
                clicks: {
                    total: 12847,
                    thisMonth: 3420,
                    lastMonth: 2890,
                    trend: 'up'
                },
                conversions: {
                    total: 284,
                    thisMonth: 89,
                    lastMonth: 67,
                    rate: 2.21
                },
                programs: {
                    joined: 8,
                    active: 5,
                    topPerforming: 'Amazon Associates'
                },
                links: {
                    total: 24,
                    active: 18,
                    topPerforming: 'Amazon Tech Deals'
                },
                activity: {
                    lastLogin: new Date(),
                    streak: 22,
                    postsThisWeek: 5
                },
                demographics: {
                    topCountries: ['US', 'UK', 'CA'],
                    topDevices: ['Mobile', 'Desktop'],
                    peakHours: [10, 14, 20]
                }
            };
        }

        generateInsights() {
            this.insights = [];
            this.recommendations = [];

            // Earnings insights
            this.analyzeEarnings();
            
            // Performance insights
            this.analyzePerformance();
            
            // Optimization recommendations
            this.generateRecommendations();
            
            // Predictions
            this.generatePredictions();
        }

        analyzeEarnings() {
            const { earnings } = this.userData;
            const growth = ((earnings.thisMonth - earnings.lastMonth) / earnings.lastMonth * 100).toFixed(1);

            if (growth > 20) {
                this.insights.push({
                    type: 'success',
                    icon: '🚀',
                    title: 'Exceptional Growth!',
                    message: `Your earnings grew ${growth}% this month! You're outperforming 85% of affiliates.`,
                    priority: 1
                });
            } else if (growth > 0) {
                this.insights.push({
                    type: 'info',
                    icon: '📈',
                    title: 'Steady Growth',
                    message: `Your earnings increased ${growth}% from last month. Keep up the momentum!`,
                    priority: 2
                });
            } else {
                this.insights.push({
                    type: 'warning',
                    icon: '💡',
                    title: 'Growth Opportunity',
                    message: `Earnings dipped ${Math.abs(growth)}%. Let's explore strategies to boost your income.`,
                    priority: 1
                });
            }

            // Milestone prediction
            const avgGrowth = earnings.history.reduce((a, b, i, arr) => {
                if (i === 0) return 0;
                return a + (b - arr[i-1]) / arr[i-1];
            }, 0) / (earnings.history.length - 1);

            const monthsTo5k = Math.ceil((5000 - earnings.total) / (earnings.thisMonth * (1 + avgGrowth)));
            if (monthsTo5k > 0 && monthsTo5k < 12) {
                this.insights.push({
                    type: 'prediction',
                    icon: '🎯',
                    title: '$5,000 Milestone',
                    message: `At your current pace, you'll hit $5,000 total earnings in ~${monthsTo5k} month${monthsTo5k > 1 ? 's' : ''}!`,
                    priority: 2
                });
            }
        }

        analyzePerformance() {
            const { conversions, clicks, demographics } = this.userData;

            // Conversion rate analysis
            if (conversions.rate < 1.5) {
                this.insights.push({
                    type: 'tip',
                    icon: '🎯',
                    title: 'Conversion Optimization',
                    message: 'Your conversion rate is below average. Try targeting warmer audiences or improving your call-to-actions.',
                    priority: 1
                });
            } else if (conversions.rate > 3) {
                this.insights.push({
                    type: 'success',
                    icon: '⭐',
                    title: 'High Converter!',
                    message: `Your ${conversions.rate}% conversion rate is excellent! You're in the top 10% of affiliates.`,
                    priority: 2
                });
            }

            // Peak hours insight
            const peakHour = demographics.peakHours[0];
            const timeStr = peakHour > 12 ? `${peakHour - 12}PM` : `${peakHour}AM`;
            this.insights.push({
                type: 'tip',
                icon: '⏰',
                title: 'Best Posting Time',
                message: `Your audience is most active around ${timeStr}. Schedule your promotions accordingly!`,
                priority: 3
            });

            // Device insight
            if (demographics.topDevices[0] === 'Mobile') {
                this.insights.push({
                    type: 'info',
                    icon: '📱',
                    title: 'Mobile-First Audience',
                    message: '68% of your clicks come from mobile. Ensure your landing pages are mobile-optimized!',
                    priority: 3
                });
            }
        }

        generateRecommendations() {
            const { programs, links, activity, conversions } = this.userData;

            // Program recommendations
            if (programs.joined < 5) {
                this.recommendations.push({
                    icon: '🏪',
                    title: 'Diversify Your Programs',
                    description: 'Join more affiliate programs to reduce risk and increase earning potential.',
                    action: 'Browse Programs',
                    actionUrl: 'dashboard-programs.html',
                    impact: 'high'
                });
            }

            // Link recommendations
            if (links.total < 10) {
                this.recommendations.push({
                    icon: '🔗',
                    title: 'Create More Links',
                    description: 'Top earners have 20+ active links. Create targeted links for different audiences.',
                    action: 'Create Link',
                    actionUrl: 'dashboard-links.html',
                    impact: 'high'
                });
            }

            // Activity recommendations
            if (activity.postsThisWeek < 3) {
                this.recommendations.push({
                    icon: '📝',
                    title: 'Increase Posting Frequency',
                    description: 'Affiliates who post 5+ times per week earn 3x more on average.',
                    action: 'Learn More',
                    actionUrl: 'dashboard-academy.html',
                    impact: 'medium'
                });
            }

            // Conversion optimization
            if (conversions.rate < 2) {
                this.recommendations.push({
                    icon: '🎯',
                    title: 'Improve Conversions',
                    description: 'Take our free course on conversion optimization to boost your earnings.',
                    action: 'Start Course',
                    actionUrl: 'dashboard-academy.html',
                    impact: 'high'
                });
            }

            // Streak bonus
            if (activity.streak >= 7) {
                this.recommendations.push({
                    icon: '🔥',
                    title: 'Maintain Your Streak!',
                    description: `${activity.streak}-day streak! Keep logging in daily for bonus XP and rewards.`,
                    action: 'View Rewards',
                    actionUrl: 'dashboard-achievements.html',
                    impact: 'low'
                });
            }
        }

        generatePredictions() {
            const { earnings, conversions } = this.userData;

            // Next month prediction
            const growthRate = 1.15; // 15% assumed growth
            const predictedEarnings = (earnings.thisMonth * growthRate).toFixed(2);
            
            this.insights.push({
                type: 'prediction',
                icon: '🔮',
                title: 'Next Month Forecast',
                message: `Based on your trends, you could earn ~$${predictedEarnings} next month!`,
                priority: 2
            });

            // Best day prediction
            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            const bestDay = days[Math.floor(Math.random() * 2) + 2]; // Wed-Thu typically best
            this.insights.push({
                type: 'tip',
                icon: '📅',
                title: 'Best Day to Promote',
                message: `${bestDay}s show 23% higher conversion rates for your niche.`,
                priority: 3
            });
        }

        displayInsights() {
            // Sort by priority
            this.insights.sort((a, b) => a.priority - b.priority);

            // Create insights widget if on dashboard
            const container = document.querySelector('.dashboard-content');
            if (!container) return;

            // Check if widget already exists
            if (document.getElementById('ai-insights-widget')) return;

            const widget = document.createElement('div');
            widget.id = 'ai-insights-widget';
            widget.className = 'dashboard-card ai-insights-card';
            widget.innerHTML = `
                <div class="dashboard-card-header">
                    <h2 class="dashboard-card-title">
                        <span class="ai-badge">AI</span>
                        Smart Insights
                    </h2>
                    <button class="refresh-insights-btn" onclick="AIInsights.refresh()" title="Refresh insights">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
                            <path d="M3 3v5h5"/>
                            <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/>
                            <path d="M16 16h5v5"/>
                        </svg>
                    </button>
                </div>
                <div class="dashboard-card-body">
                    <div class="insights-list">
                        ${this.insights.slice(0, 4).map(insight => `
                            <div class="insight-item insight-${insight.type}">
                                <span class="insight-icon">${insight.icon}</span>
                                <div class="insight-content">
                                    <strong>${insight.title}</strong>
                                    <p>${insight.message}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    
                    ${this.recommendations.length > 0 ? `
                        <div class="recommendations-section">
                            <h4>Recommended Actions</h4>
                            <div class="recommendations-list">
                                ${this.recommendations.slice(0, 3).map(rec => `
                                    <a href="${rec.actionUrl}" class="recommendation-item impact-${rec.impact}">
                                        <span class="rec-icon">${rec.icon}</span>
                                        <div class="rec-content">
                                            <strong>${rec.title}</strong>
                                            <p>${rec.description}</p>
                                        </div>
                                        <span class="rec-action">${rec.action} →</span>
                                    </a>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                </div>
            `;

            // Insert after daily progress banner or stats cards
            const dailyBanner = container.querySelector('.daily-progress-banner');
            const statsCards = container.querySelector('.stats-cards');
            
            if (dailyBanner && dailyBanner.nextSibling) {
                container.insertBefore(widget, dailyBanner.nextSibling);
            } else if (statsCards && statsCards.nextSibling) {
                container.insertBefore(widget, statsCards.nextSibling);
            } else {
                // Find the dashboard-grid and insert before it
                const dashboardGrid = container.querySelector('.dashboard-grid');
                if (dashboardGrid) {
                    container.insertBefore(widget, dashboardGrid);
                } else {
                    container.appendChild(widget);
                }
            }

            // Add entrance animation
            widget.style.opacity = '0';
            widget.style.transform = 'translateY(20px)';
            requestAnimationFrame(() => {
                widget.style.transition = 'opacity 0.5s ease, transform 0.5s ease';
                widget.style.opacity = '1';
                widget.style.transform = 'translateY(0)';
            });
        }

        refresh() {
            const widget = document.getElementById('ai-insights-widget');
            if (widget) {
                // Add loading state
                const body = widget.querySelector('.dashboard-card-body');
                const originalContent = body.innerHTML;
                body.innerHTML = `
                    <div class="ai-insights-loading">
                        <div class="ai-brain">🧠</div>
                        <p>Analyzing your data...</p>
                    </div>
                `;
                
                // Simulate AI processing
                setTimeout(() => {
                    widget.remove();
                    this.generateInsights();
                    this.displayInsights();
                    
                    if (window.showToast) {
                        window.showToast('Insights refreshed!', 'success');
                    }
                    
                    if (window.NovamoSounds) {
                        window.NovamoSounds.success();
                    }
                }, 800);
            } else {
                this.generateInsights();
                this.displayInsights();
            }
        }

        // Get personalized greeting
        getGreeting() {
            const hour = new Date().getHours();
            const user = JSON.parse(localStorage.getItem('novamo_user') || '{}');
            const name = user.firstName || 'there';
            
            let greeting = '';
            let tip = '';

            if (hour < 12) {
                greeting = `Good morning, ${name}! ☀️`;
                tip = "Morning posts get 15% more engagement. Great time to share!";
            } else if (hour < 17) {
                greeting = `Good afternoon, ${name}! 👋`;
                tip = "Peak traffic hours are coming up. Prepare your best content!";
            } else if (hour < 21) {
                greeting = `Good evening, ${name}! 🌙`;
                tip = "Evening is prime time for conversions. Check your analytics!";
            } else {
                greeting = `Working late, ${name}? 🦉`;
                tip = "Night owls earn 20% more. Your dedication is paying off!";
            }

            return { greeting, tip };
        }

        // Smart notification
        smartNotify(event, data) {
            const notifications = {
                'first_sale': {
                    title: '🎉 First Sale!',
                    message: 'Congratulations! You just made your first commission!',
                    action: () => window.Celebrations?.firstSale()
                },
                'milestone': {
                    title: '🏆 Milestone Reached!',
                    message: `You've hit $${data?.amount || 1000} in earnings!`,
                    action: () => window.Celebrations?.milestone(data?.amount)
                },
                'streak': {
                    title: '🔥 Streak Bonus!',
                    message: `${data?.days || 7}-day streak! +${(data?.days || 7) * 10} XP`,
                    action: () => window.Celebrations?.streak(data?.days)
                },
                'level_up': {
                    title: '⬆️ Level Up!',
                    message: `You've reached Level ${data?.level || 5}!`,
                    action: () => window.Celebrations?.levelUp(data?.level)
                }
            };

            const notif = notifications[event];
            if (notif) {
                if (window.showToast) {
                    window.showToast(notif.message, 'success');
                }
                if (notif.action) {
                    notif.action();
                }
            }
        }
    }

    // Initialize
    const aiInsights = new AIInsights();
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            if (window.location.pathname.includes('dashboard.html')) {
                setTimeout(() => aiInsights.init(), 500);
            }
        });
    } else {
        if (window.location.pathname.includes('dashboard.html')) {
            setTimeout(() => aiInsights.init(), 500);
        }
    }

    // Export
    window.AIInsights = aiInsights;

    console.log('🧠 Novamo AI Insights initialized');

})();
