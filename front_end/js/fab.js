/**
 * Novamo Floating Action Button (FAB)
 * Quick access to common actions
 */

(function() {
    'use strict';

    class FloatingActionButton {
        constructor() {
            this.container = null;
            this.isOpen = false;
        }

        init() {
            // Only show on dashboard pages
            if (!window.location.pathname.includes('dashboard')) return;
            if (window.location.pathname.includes('admin')) return;
            
            this.create();
            this.bindEvents();
        }

        create() {
            this.container = document.createElement('div');
            this.container.className = 'fab-container';
            this.container.id = 'fab';
            this.container.innerHTML = `
                <div class="fab-menu">
                    <div class="fab-item">
                        <span class="fab-item-label">Create Link</span>
                        <button class="fab-item-btn" data-action="create-link" title="Create Link">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M9 17H7A5 5 0 0 1 7 7h2"/>
                                <path d="M15 7h2a5 5 0 1 1 0 10h-2"/>
                                <line x1="8" x2="16" y1="12" y2="12"/>
                            </svg>
                        </button>
                    </div>
                    <div class="fab-item">
                        <span class="fab-item-label">Find Programs</span>
                        <button class="fab-item-btn" data-action="programs" title="Find Programs">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <circle cx="11" cy="11" r="8"/>
                                <path d="m21 21-4.3-4.3"/>
                            </svg>
                        </button>
                    </div>
                    <div class="fab-item">
                        <span class="fab-item-label">View Analytics</span>
                        <button class="fab-item-btn" data-action="analytics" title="View Analytics">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M3 3v18h18"/>
                                <path d="m19 9-5 5-4-4-3 3"/>
                            </svg>
                        </button>
                    </div>
                    <div class="fab-item">
                        <span class="fab-item-label">Withdraw</span>
                        <button class="fab-item-btn" data-action="withdraw" title="Withdraw">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <path d="M21 12V7H5a2 2 0 0 1 0-4h14v4"/>
                                <path d="M3 5v14a2 2 0 0 0 2 2h16v-5"/>
                                <path d="M18 12a2 2 0 0 0 0 4h4v-4Z"/>
                            </svg>
                        </button>
                    </div>
                </div>
                <button class="fab-main" aria-label="Quick Actions">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="12" x2="12" y1="5" y2="19"/>
                        <line x1="5" x2="19" y1="12" y2="12"/>
                    </svg>
                </button>
            `;

            document.body.appendChild(this.container);
        }

        bindEvents() {
            const mainBtn = this.container.querySelector('.fab-main');
            const menuItems = this.container.querySelectorAll('.fab-item-btn');

            mainBtn.addEventListener('click', () => {
                this.toggle();
                if (window.NovamoSounds) window.NovamoSounds.pop();
            });

            menuItems.forEach(item => {
                item.addEventListener('click', (e) => {
                    const action = e.currentTarget.dataset.action;
                    this.handleAction(action);
                    this.close();
                });
            });

            // Close on outside click
            document.addEventListener('click', (e) => {
                if (this.isOpen && !this.container.contains(e.target)) {
                    this.close();
                }
            });

            // Close on escape
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.isOpen) {
                    this.close();
                }
            });
        }

        toggle() {
            this.isOpen ? this.close() : this.open();
        }

        open() {
            this.isOpen = true;
            this.container.classList.add('open');
        }

        close() {
            this.isOpen = false;
            this.container.classList.remove('open');
        }

        handleAction(action) {
            if (window.NovamoSounds) window.NovamoSounds.click();
            
            switch (action) {
                case 'create-link':
                    window.location.href = 'dashboard-links.html';
                    break;
                case 'programs':
                    window.location.href = 'dashboard-programs.html';
                    break;
                case 'analytics':
                    window.location.href = 'dashboard-analytics.html';
                    break;
                case 'withdraw':
                    window.location.href = 'dashboard-wallet.html';
                    break;
            }
        }
    }

    // Initialize
    const fab = new FloatingActionButton();
    
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => fab.init());
    } else {
        fab.init();
    }

    window.FAB = fab;

})();
