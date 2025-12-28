/**
 * Novamo Real-time Collaboration
 * Team features, shared workspaces, and live collaboration
 */

(function() {
    'use strict';

    class Collaboration {
        constructor() {
            this.teamMembers = [];
            this.activeUsers = [];
            this.sharedLinks = [];
            this.chatMessages = [];
            this.isConnected = false;
        }

        // Initialize
        init() {
            this.loadTeamData();
            this.setupPresence();
            this.setupTeamChat();
            this.setupSharedWorkspace();
            console.log('👥 Novamo Collaboration initialized');
        }

        // Load team data
        loadTeamData() {
            // Simulated team members
            this.teamMembers = [
                { id: 1, name: 'Athanase Abayo', avatar: 'AA', role: 'Team Lead', status: 'online', earnings: 4285 },
                { id: 2, name: 'Sarah Johnson', avatar: 'SJ', role: 'Affiliate', status: 'online', earnings: 2150 },
                { id: 3, name: 'Mike Chen', avatar: 'MC', role: 'Affiliate', status: 'away', earnings: 1890 },
                { id: 4, name: 'Emma Wilson', avatar: 'EW', role: 'Affiliate', status: 'offline', earnings: 1245 }
            ];

            this.activeUsers = this.teamMembers.filter(m => m.status === 'online');
        }

        // Setup presence indicators
        setupPresence() {
            // Add presence indicator to header
            const header = document.querySelector('.dashboard-header-right, .admin-header-right');
            if (!header || header.querySelector('.presence-indicator')) return;

            const presence = document.createElement('div');
            presence.className = 'presence-indicator';
            presence.innerHTML = `
                <button class="presence-btn" id="presence-btn">
                    <div class="presence-avatars">
                        ${this.activeUsers.slice(0, 3).map(u => `
                            <div class="presence-avatar" title="${u.name}">
                                <span>${u.avatar}</span>
                                <span class="presence-dot ${u.status}"></span>
                            </div>
                        `).join('')}
                        ${this.activeUsers.length > 3 ? `
                            <div class="presence-avatar more">+${this.activeUsers.length - 3}</div>
                        ` : ''}
                    </div>
                    <span class="presence-count">${this.activeUsers.length} online</span>
                </button>
            `;

            // Insert before user menu
            const userMenu = header.querySelector('.user-menu');
            if (userMenu) {
                header.insertBefore(presence, userMenu);
            } else {
                header.appendChild(presence);
            }

            // Setup click handler
            document.getElementById('presence-btn')?.addEventListener('click', () => {
                this.showTeamPanel();
            });
        }

        // Show team panel
        showTeamPanel() {
            // Remove existing panel
            document.getElementById('team-panel')?.remove();

            const panel = document.createElement('div');
            panel.className = 'team-panel';
            panel.id = 'team-panel';
            panel.innerHTML = `
                <div class="team-panel-content">
                    <div class="team-panel-header">
                        <h3>Team Members</h3>
                        <button class="team-panel-close" onclick="Collaboration.closeTeamPanel()">
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="18" y1="6" x2="6" y2="18"/>
                                <line x1="6" y1="6" x2="18" y2="18"/>
                            </svg>
                        </button>
                    </div>
                    <div class="team-panel-tabs">
                        <button class="team-tab active" data-tab="members">Members</button>
                        <button class="team-tab" data-tab="chat">Team Chat</button>
                        <button class="team-tab" data-tab="shared">Shared Links</button>
                    </div>
                    <div class="team-panel-body">
                        <div class="team-tab-content active" id="tab-members">
                            ${this.renderTeamMembers()}
                        </div>
                        <div class="team-tab-content" id="tab-chat">
                            ${this.renderTeamChat()}
                        </div>
                        <div class="team-tab-content" id="tab-shared">
                            ${this.renderSharedLinks()}
                        </div>
                    </div>
                </div>
            `;

            document.body.appendChild(panel);

            // Setup tabs
            panel.querySelectorAll('.team-tab').forEach(tab => {
                tab.addEventListener('click', () => {
                    panel.querySelectorAll('.team-tab').forEach(t => t.classList.remove('active'));
                    panel.querySelectorAll('.team-tab-content').forEach(c => c.classList.remove('active'));
                    tab.classList.add('active');
                    document.getElementById(`tab-${tab.dataset.tab}`)?.classList.add('active');
                });
            });

            // Setup chat
            this.setupChatInput();

            // Animate in
            requestAnimationFrame(() => {
                panel.classList.add('show');
            });

            // Play sound
            if (window.NovamoSounds) {
                window.NovamoSounds.click();
            }
        }

        // Render team members
        renderTeamMembers() {
            return `
                <div class="team-members-list">
                    ${this.teamMembers.map(member => `
                        <div class="team-member-item">
                            <div class="team-member-avatar">
                                <span>${member.avatar}</span>
                                <span class="status-dot ${member.status}"></span>
                            </div>
                            <div class="team-member-info">
                                <span class="team-member-name">${member.name}</span>
                                <span class="team-member-role">${member.role}</span>
                            </div>
                            <div class="team-member-stats">
                                <span class="team-member-earnings">$${member.earnings.toLocaleString()}</span>
                                <span class="team-member-status">${member.status}</span>
                            </div>
                            <div class="team-member-actions">
                                <button class="team-action-btn" title="Message" onclick="Collaboration.messageUser(${member.id})">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                                    </svg>
                                </button>
                                <button class="team-action-btn" title="View Profile" onclick="Collaboration.viewProfile(${member.id})">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
                                        <circle cx="12" cy="7" r="4"/>
                                    </svg>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
                <button class="invite-team-btn" onclick="Collaboration.inviteTeamMember()">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/>
                        <circle cx="9" cy="7" r="4"/>
                        <line x1="19" y1="8" x2="19" y2="14"/>
                        <line x1="22" y1="11" x2="16" y2="11"/>
                    </svg>
                    Invite Team Member
                </button>
            `;
        }

        // Render team chat
        renderTeamChat() {
            const messages = [
                { user: 'Sarah Johnson', avatar: 'SJ', message: 'Just hit my first $1000 this month! 🎉', time: '2m ago' },
                { user: 'Mike Chen', avatar: 'MC', message: 'Congrats Sarah! Any tips?', time: '1m ago' },
                { user: 'Athanase Abayo', avatar: 'AA', message: 'Great work team! Keep pushing 💪', time: 'Just now' }
            ];

            return `
                <div class="team-chat">
                    <div class="team-chat-messages" id="team-chat-messages">
                        ${messages.map(msg => `
                            <div class="chat-message">
                                <div class="chat-avatar">${msg.avatar}</div>
                                <div class="chat-content">
                                    <div class="chat-header">
                                        <span class="chat-user">${msg.user}</span>
                                        <span class="chat-time">${msg.time}</span>
                                    </div>
                                    <p class="chat-text">${msg.message}</p>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                    <div class="team-chat-input">
                        <input type="text" id="team-chat-input" placeholder="Type a message...">
                        <button class="chat-send-btn" onclick="Collaboration.sendTeamMessage()">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="22" y1="2" x2="11" y2="13"/>
                                <polygon points="22 2 15 22 11 13 2 9 22 2"/>
                            </svg>
                        </button>
                    </div>
                </div>
            `;
        }

        // Render shared links
        renderSharedLinks() {
            const sharedLinks = [
                { name: 'Amazon Holiday Deals', clicks: 1245, conversions: 89, owner: 'Athanase' },
                { name: 'Tech Gadgets Bundle', clicks: 892, conversions: 45, owner: 'Sarah' },
                { name: 'Fashion Week Special', clicks: 567, conversions: 23, owner: 'Mike' }
            ];

            return `
                <div class="shared-links-list">
                    ${sharedLinks.map(link => `
                        <div class="shared-link-item">
                            <div class="shared-link-info">
                                <span class="shared-link-name">${link.name}</span>
                                <span class="shared-link-owner">by ${link.owner}</span>
                            </div>
                            <div class="shared-link-stats">
                                <span>${link.clicks} clicks</span>
                                <span>${link.conversions} conversions</span>
                            </div>
                            <button class="use-link-btn" onclick="Collaboration.useSharedLink('${link.name}')">
                                Use Link
                            </button>
                        </div>
                    `).join('')}
                </div>
                <button class="share-link-btn" onclick="Collaboration.shareNewLink()">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <circle cx="18" cy="5" r="3"/>
                        <circle cx="6" cy="12" r="3"/>
                        <circle cx="18" cy="19" r="3"/>
                        <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/>
                        <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/>
                    </svg>
                    Share a Link with Team
                </button>
            `;
        }

        // Setup chat input
        setupChatInput() {
            const input = document.getElementById('team-chat-input');
            if (input) {
                input.addEventListener('keypress', (e) => {
                    if (e.key === 'Enter') {
                        this.sendTeamMessage();
                    }
                });
            }
        }

        // Setup team chat
        setupTeamChat() {
            // Simulated real-time messages
            setInterval(() => {
                if (Math.random() > 0.95 && document.getElementById('team-chat-messages')) {
                    this.receiveMessage();
                }
            }, 10000);
        }

        // Setup shared workspace
        setupSharedWorkspace() {
            // Add collaboration indicators to links
            document.querySelectorAll('.link-item, .affiliate-link').forEach(link => {
                if (!link.querySelector('.collab-indicator')) {
                    const indicator = document.createElement('span');
                    indicator.className = 'collab-indicator';
                    indicator.innerHTML = `
                        <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                            <circle cx="9" cy="7" r="4"/>
                            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
                        </svg>
                    `;
                    indicator.title = 'Shared with team';
                    link.appendChild(indicator);
                }
            });
        }

        // Close team panel
        closeTeamPanel() {
            const panel = document.getElementById('team-panel');
            if (panel) {
                panel.classList.remove('show');
                setTimeout(() => panel.remove(), 300);
            }
        }

        // Send team message
        sendTeamMessage() {
            const input = document.getElementById('team-chat-input');
            if (!input || !input.value.trim()) return;

            const message = input.value.trim();
            const messagesContainer = document.getElementById('team-chat-messages');

            if (messagesContainer) {
                const msgEl = document.createElement('div');
                msgEl.className = 'chat-message own';
                msgEl.innerHTML = `
                    <div class="chat-avatar">AA</div>
                    <div class="chat-content">
                        <div class="chat-header">
                            <span class="chat-user">You</span>
                            <span class="chat-time">Just now</span>
                        </div>
                        <p class="chat-text">${message}</p>
                    </div>
                `;
                messagesContainer.appendChild(msgEl);
                messagesContainer.scrollTop = messagesContainer.scrollHeight;
            }

            input.value = '';

            // Play sound
            if (window.NovamoSounds) {
                window.NovamoSounds.message();
            }
        }

        // Receive message (simulated)
        receiveMessage() {
            const messages = [
                { user: 'Sarah Johnson', avatar: 'SJ', message: 'Anyone tried the new program?' },
                { user: 'Mike Chen', avatar: 'MC', message: 'Great conversion rates today!' },
                { user: 'Emma Wilson', avatar: 'EW', message: 'Just joined the team! 👋' }
            ];

            const msg = messages[Math.floor(Math.random() * messages.length)];
            const messagesContainer = document.getElementById('team-chat-messages');

            if (messagesContainer) {
                const msgEl = document.createElement('div');
                msgEl.className = 'chat-message';
                msgEl.innerHTML = `
                    <div class="chat-avatar">${msg.avatar}</div>
                    <div class="chat-content">
                        <div class="chat-header">
                            <span class="chat-user">${msg.user}</span>
                            <span class="chat-time">Just now</span>
                        </div>
                        <p class="chat-text">${msg.message}</p>
                    </div>
                `;
                messagesContainer.appendChild(msgEl);
                messagesContainer.scrollTop = messagesContainer.scrollHeight;

                // Play notification sound
                if (window.NovamoSounds) {
                    window.NovamoSounds.message();
                }
            }
        }

        // Message user
        messageUser(userId) {
            const user = this.teamMembers.find(m => m.id === userId);
            if (user && window.showToast) {
                window.showToast(`Opening chat with ${user.name}...`, 'info');
            }
        }

        // View profile
        viewProfile(userId) {
            const user = this.teamMembers.find(m => m.id === userId);
            if (user && window.showToast) {
                window.showToast(`Viewing ${user.name}'s profile`, 'info');
            }
        }

        // Invite team member
        inviteTeamMember() {
            if (window.showToast) {
                window.showToast('Invite link copied to clipboard!', 'success');
            }
            navigator.clipboard?.writeText('https://novamo.com/invite/team123');
        }

        // Use shared link
        useSharedLink(name) {
            if (window.showToast) {
                window.showToast(`Added "${name}" to your links!`, 'success');
            }
            if (window.NovamoSounds) {
                window.NovamoSounds.success();
            }
        }

        // Share new link
        shareNewLink() {
            if (window.showToast) {
                window.showToast('Select a link to share with your team', 'info');
            }
        }
    }

    // Initialize
    const collaboration = new Collaboration();
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => collaboration.init());
    } else {
        collaboration.init();
    }

    // Export
    window.Collaboration = collaboration;

})();
