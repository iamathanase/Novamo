/**
 * Novamo Button Functionality
 * Comprehensive button handlers for all dashboard and admin pages
 */

(function() {
    'use strict';

    // =====================================================
    // PROGRAM BUTTONS (Join Program, Details)
    // =====================================================

    const ProgramButtons = {
        init: function() {
            // Join Program buttons
            document.querySelectorAll('.program-card-footer .btn-primary').forEach(btn => {
                if (btn.textContent.includes('Join')) {
                    btn.addEventListener('click', (e) => this.joinProgram(e));
                }
            });

            // Details buttons
            document.querySelectorAll('.program-card-footer .btn-outline').forEach(btn => {
                if (btn.textContent.includes('Details')) {
                    btn.addEventListener('click', (e) => this.showDetails(e));
                }
            });
        },

        joinProgram: function(e) {
            const btn = e.target;
            const card = btn.closest('.program-card');
            const programName = card.querySelector('h3').textContent;
            
            // Disable button and show loading
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner-small"></span> Joining...';
            
            // Simulate API call
            setTimeout(() => {
                btn.innerHTML = '✓ Joined';
                btn.classList.remove('btn-primary');
                btn.classList.add('btn-success');
                btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
                
                // Show success toast
                if (window.showToast) {
                    window.showToast(`🎉 Successfully joined ${programName}!`, 'success');
                }
                
                // Trigger confetti
                if (window.Confetti) {
                    window.Confetti.launch({ particleCount: 50, origin: { x: 0.5, y: 0.6 } });
                }
                
                // Play success sound
                if (window.NovamoSounds) {
                    window.NovamoSounds.success();
                }
                
                // Sparkle effect on card
                if (window.Particles) {
                    window.Particles.sparkle(card);
                }
            }, 1500);
        },

        showDetails: function(e) {
            const card = e.target.closest('.program-card');
            const programName = card.querySelector('h3').textContent;
            const category = card.querySelector('.program-card-category').textContent;
            const rating = card.querySelector('.program-card-rating span').textContent;
            const stats = card.querySelectorAll('.program-stat');
            const tags = card.querySelectorAll('.program-tag');
            
            // Get stats
            const commission = stats[0]?.querySelector('.program-stat-value')?.textContent || 'N/A';
            const cookie = stats[1]?.querySelector('.program-stat-value')?.textContent || 'N/A';
            const minPayout = stats[2]?.querySelector('.program-stat-value')?.textContent || 'N/A';
            
            // Get tags
            const tagList = Array.from(tags).map(t => t.textContent).join(', ');
            
            // Create modal
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.id = 'programDetailsModal';
            modal.style.display = 'flex';
            modal.innerHTML = `
                <div class="modal-content" style="max-width: 500px;">
                    <div class="modal-header">
                        <h3>${programName}</h3>
                        <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div style="display: flex; align-items: center; gap: 1rem; margin-bottom: 1.5rem;">
                            <div class="program-card-logo" style="width: 60px; height: 60px; font-size: 1.5rem;">${programName.substring(0, 2).toUpperCase()}</div>
                            <div>
                                <div style="font-weight: 600; font-size: 1.1rem;">${programName}</div>
                                <div style="color: var(--muted-foreground); font-size: 0.9rem;">${category}</div>
                                <div style="color: #f59e0b; font-size: 0.85rem;">⭐ ${rating}</div>
                            </div>
                        </div>
                        
                        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
                            <div style="text-align: center; padding: 1rem; background: var(--secondary); border-radius: var(--radius);">
                                <div style="font-size: 1.25rem; font-weight: 700; color: var(--primary);">${commission}</div>
                                <div style="font-size: 0.75rem; color: var(--muted-foreground);">Commission</div>
                            </div>
                            <div style="text-align: center; padding: 1rem; background: var(--secondary); border-radius: var(--radius);">
                                <div style="font-size: 1.25rem; font-weight: 700;">${cookie}</div>
                                <div style="font-size: 0.75rem; color: var(--muted-foreground);">Cookie Duration</div>
                            </div>
                            <div style="text-align: center; padding: 1rem; background: var(--secondary); border-radius: var(--radius);">
                                <div style="font-size: 1.25rem; font-weight: 700;">${minPayout}</div>
                                <div style="font-size: 0.75rem; color: var(--muted-foreground);">Min Payout</div>
                            </div>
                        </div>
                        
                        <div style="margin-bottom: 1.5rem;">
                            <h4 style="font-size: 0.9rem; margin-bottom: 0.5rem;">Features</h4>
                            <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                                ${tagList.split(', ').map(tag => `<span class="program-tag">${tag}</span>`).join('')}
                            </div>
                        </div>
                        
                        <div style="padding: 1rem; background: linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(34, 197, 94, 0.1)); border-radius: var(--radius); border: 1px solid var(--border);">
                            <h4 style="font-size: 0.9rem; margin-bottom: 0.5rem;">📋 Program Description</h4>
                            <p style="font-size: 0.85rem; color: var(--muted-foreground); line-height: 1.6;">
                                Join ${programName} and earn competitive commissions on every sale. With a ${cookie} cookie duration and ${minPayout} minimum payout, it's perfect for affiliates of all levels.
                            </p>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="this.closest('.modal').remove()">Close</button>
                        <button class="btn btn-primary" onclick="ProgramButtons.joinFromModal('${programName}', this)">Join Program</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            // Animate in
            setTimeout(() => modal.classList.add('show'), 10);
            
            // Close on backdrop click
            modal.addEventListener('click', (e) => {
                if (e.target === modal) modal.remove();
            });
        },

        joinFromModal: function(programName, btn) {
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner-small"></span> Joining...';
            
            setTimeout(() => {
                btn.innerHTML = '✓ Joined!';
                btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
                
                if (window.showToast) {
                    window.showToast(`🎉 Successfully joined ${programName}!`, 'success');
                }
                
                if (window.Confetti) {
                    window.Confetti.launch({ particleCount: 80 });
                }
                
                setTimeout(() => {
                    btn.closest('.modal').remove();
                }, 1000);
            }, 1500);
        }
    };

    // Make joinFromModal accessible globally
    window.ProgramButtons = ProgramButtons;

    // =====================================================
    // LINK BUTTONS (Copy, Share, Stats, Edit)
    // =====================================================

    const LinkButtons = {
        init: function() {
            // Copy buttons
            document.querySelectorAll('.link-action-btn[title="Copy Link"]').forEach(btn => {
                btn.addEventListener('click', (e) => this.copyLink(e));
            });

            // Share buttons
            document.querySelectorAll('.link-action-btn[title="Share"]').forEach(btn => {
                btn.addEventListener('click', (e) => this.shareLink(e));
            });

            // Stats buttons
            document.querySelectorAll('.link-action-btn[title="View Stats"]').forEach(btn => {
                btn.addEventListener('click', (e) => this.viewStats(e));
            });

            // Edit buttons
            document.querySelectorAll('.link-action-btn[title="Edit"]').forEach(btn => {
                btn.addEventListener('click', (e) => this.editLink(e));
            });

            // Create Link modal submit
            this.initCreateLinkModal();
            
            // Link filters
            this.initLinkFilters();
        },

        copyLink: function(e) {
            const row = e.target.closest('.link-row');
            const linkUrl = row.querySelector('.link-url')?.textContent || 'https://nvmo.link/example';
            
            if (window.copyToClipboard) {
                window.copyToClipboard('https://' + linkUrl, '📋 Link copied to clipboard!');
            }
            
            // Visual feedback
            const btn = e.target.closest('.link-action-btn');
            btn.style.color = '#22c55e';
            setTimeout(() => btn.style.color = '', 1000);
        },

        shareLink: function(e) {
            const row = e.target.closest('.link-row');
            const linkName = row.querySelector('.link-name')?.textContent || 'Affiliate Link';
            const linkUrl = row.querySelector('.link-url')?.textContent || 'nvmo.link/example';
            
            this.openShareModal('https://' + linkUrl, linkName);
        },

        openShareModal: function(url, title) {
            // Check if share modal exists
            let modal = document.getElementById('shareModal');
            if (!modal) {
                modal = document.createElement('div');
                modal.className = 'modal';
                modal.id = 'shareModal';
                modal.innerHTML = `
                    <div class="modal-content" style="max-width: 400px;">
                        <div class="modal-header">
                            <h3>Share Link</h3>
                            <button class="modal-close" onclick="document.getElementById('shareModal').style.display='none'">&times;</button>
                        </div>
                        <div class="modal-body">
                            <p id="shareTitle" style="font-weight: 600; margin-bottom: 1rem;"></p>
                            <div style="display: flex; gap: 0.5rem; margin-bottom: 1.5rem;">
                                <input type="text" id="shareUrl" readonly style="flex: 1; padding: 0.75rem; background: var(--secondary); border: 1px solid var(--border); border-radius: var(--radius); color: var(--foreground);">
                                <button onclick="LinkButtons.copyShareLink()" class="btn btn-primary" style="padding: 0.75rem 1rem;">Copy</button>
                            </div>
                            <p style="font-size: 0.85rem; color: var(--muted-foreground); margin-bottom: 1rem;">Share on social media:</p>
                            <div style="display: flex; gap: 0.75rem; justify-content: center; flex-wrap: wrap;">
                                <button onclick="LinkButtons.shareToTwitter()" class="share-social-btn" style="width: 48px; height: 48px; border-radius: 50%; border: none; cursor: pointer; background: #000; color: white;">𝕏</button>
                                <button onclick="LinkButtons.shareToFacebook()" class="share-social-btn" style="width: 48px; height: 48px; border-radius: 50%; border: none; cursor: pointer; background: #1877F2; color: white;">f</button>
                                <button onclick="LinkButtons.shareToWhatsApp()" class="share-social-btn" style="width: 48px; height: 48px; border-radius: 50%; border: none; cursor: pointer; background: #25D366; color: white;">💬</button>
                                <button onclick="LinkButtons.shareToLinkedIn()" class="share-social-btn" style="width: 48px; height: 48px; border-radius: 50%; border: none; cursor: pointer; background: #0A66C2; color: white;">in</button>
                                <button onclick="LinkButtons.shareToTelegram()" class="share-social-btn" style="width: 48px; height: 48px; border-radius: 50%; border: none; cursor: pointer; background: #0088cc; color: white;">✈</button>
                            </div>
                        </div>
                    </div>
                `;
                document.body.appendChild(modal);
            }
            
            document.getElementById('shareTitle').textContent = title;
            document.getElementById('shareUrl').value = url;
            modal.style.display = 'flex';
            
            // Close on backdrop click
            modal.onclick = (e) => {
                if (e.target === modal) modal.style.display = 'none';
            };
        },

        copyShareLink: function() {
            const url = document.getElementById('shareUrl').value;
            if (window.copyToClipboard) {
                window.copyToClipboard(url, '📋 Link copied!');
            }
        },

        shareToTwitter: function() {
            const url = document.getElementById('shareUrl').value;
            const title = document.getElementById('shareTitle').textContent;
            window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`, '_blank');
        },

        shareToFacebook: function() {
            const url = document.getElementById('shareUrl').value;
            window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
        },

        shareToWhatsApp: function() {
            const url = document.getElementById('shareUrl').value;
            const title = document.getElementById('shareTitle').textContent;
            window.open(`https://wa.me/?text=${encodeURIComponent(title + ' ' + url)}`, '_blank');
        },

        shareToLinkedIn: function() {
            const url = document.getElementById('shareUrl').value;
            window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
        },

        shareToTelegram: function() {
            const url = document.getElementById('shareUrl').value;
            const title = document.getElementById('shareTitle').textContent;
            window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`, '_blank');
        },

        viewStats: function(e) {
            const row = e.target.closest('.link-row');
            const linkName = row.querySelector('.link-name')?.textContent || 'Link';
            const clicks = row.querySelectorAll('.link-col')[2]?.textContent || '0';
            const conversions = row.querySelectorAll('.link-col')[3]?.textContent || '0';
            const earnings = row.querySelector('.link-earnings')?.textContent || '$0';
            
            const conversionRate = clicks > 0 ? ((parseInt(conversions) / parseInt(clicks.replace(/,/g, ''))) * 100).toFixed(2) : 0;
            
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.style.display = 'flex';
            modal.innerHTML = `
                <div class="modal-content" style="max-width: 500px;">
                    <div class="modal-header">
                        <h3>📊 Link Statistics</h3>
                        <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <h4 style="margin-bottom: 1rem;">${linkName}</h4>
                        
                        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 1rem; margin-bottom: 1.5rem;">
                            <div style="padding: 1.25rem; background: var(--secondary); border-radius: var(--radius); text-align: center;">
                                <div style="font-size: 1.75rem; font-weight: 700; color: #3b82f6;">${clicks}</div>
                                <div style="font-size: 0.8rem; color: var(--muted-foreground);">Total Clicks</div>
                            </div>
                            <div style="padding: 1.25rem; background: var(--secondary); border-radius: var(--radius); text-align: center;">
                                <div style="font-size: 1.75rem; font-weight: 700; color: #22c55e;">${conversions}</div>
                                <div style="font-size: 0.8rem; color: var(--muted-foreground);">Conversions</div>
                            </div>
                            <div style="padding: 1.25rem; background: var(--secondary); border-radius: var(--radius); text-align: center;">
                                <div style="font-size: 1.75rem; font-weight: 700; color: #f59e0b;">${conversionRate}%</div>
                                <div style="font-size: 0.8rem; color: var(--muted-foreground);">Conversion Rate</div>
                            </div>
                            <div style="padding: 1.25rem; background: var(--secondary); border-radius: var(--radius); text-align: center;">
                                <div style="font-size: 1.75rem; font-weight: 700; color: var(--primary);">${earnings}</div>
                                <div style="font-size: 0.8rem; color: var(--muted-foreground);">Total Earnings</div>
                            </div>
                        </div>
                        
                        <div style="padding: 1rem; background: linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(34, 197, 94, 0.1)); border-radius: var(--radius);">
                            <h5 style="font-size: 0.85rem; margin-bottom: 0.5rem;">📈 Performance Trend</h5>
                            <div style="display: flex; align-items: center; gap: 0.5rem;">
                                <span style="color: #22c55e;">↑ 12%</span>
                                <span style="font-size: 0.8rem; color: var(--muted-foreground);">vs last week</span>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="this.closest('.modal').remove()">Close</button>
                        <a href="dashboard-analytics.html" class="btn btn-primary">View Full Analytics</a>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
        },

        editLink: function(e) {
            const row = e.target.closest('.link-row');
            const linkName = row.querySelector('.link-name')?.textContent || '';
            const linkUrl = row.querySelector('.link-url')?.textContent || '';
            const program = row.querySelector('.link-program')?.textContent || '';
            
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.style.display = 'flex';
            modal.innerHTML = `
                <div class="modal-content">
                    <div class="modal-header">
                        <h3>Edit Link</h3>
                        <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="form-group">
                            <label>Link Name</label>
                            <input type="text" value="${linkName}" id="editLinkName">
                        </div>
                        <div class="form-group">
                            <label>Program</label>
                            <input type="text" value="${program}" disabled style="opacity: 0.6;">
                        </div>
                        <div class="form-group">
                            <label>Short URL</label>
                            <input type="text" value="${linkUrl}" id="editLinkUrl">
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="this.closest('.modal').remove()">Cancel</button>
                        <button class="btn btn-primary" onclick="LinkButtons.saveEdit(this)">Save Changes</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
        },

        saveEdit: function(btn) {
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner-small"></span> Saving...';
            
            setTimeout(() => {
                if (window.showToast) {
                    window.showToast('✓ Link updated successfully!', 'success');
                }
                btn.closest('.modal').remove();
            }, 1000);
        },

        initCreateLinkModal: function() {
            const modal = document.getElementById('createLinkModal');
            if (!modal) return;
            
            const submitBtn = modal.querySelector('.modal-footer .btn-primary');
            if (submitBtn) {
                submitBtn.addEventListener('click', () => {
                    const linkName = modal.querySelector('input[placeholder*="Holiday"]')?.value;
                    const program = modal.querySelector('select')?.value;
                    const destUrl = modal.querySelector('input[type="url"]')?.value;
                    
                    if (!linkName || !destUrl) {
                        if (window.showToast) {
                            window.showToast('Please fill in all required fields', 'error');
                        }
                        return;
                    }
                    
                    submitBtn.disabled = true;
                    submitBtn.innerHTML = '<span class="spinner-small"></span> Creating...';
                    
                    setTimeout(() => {
                        modal.style.display = 'none';
                        submitBtn.disabled = false;
                        submitBtn.textContent = 'Create Link';
                        
                        // Clear form
                        modal.querySelectorAll('input').forEach(i => i.value = '');
                        
                        if (window.showToast) {
                            window.showToast('🔗 New affiliate link created!', 'success');
                        }
                        
                        if (window.Confetti) {
                            window.Confetti.launch({ particleCount: 30 });
                        }
                    }, 1500);
                });
            }
        },

        initLinkFilters: function() {
            document.querySelectorAll('.links-table').forEach(table => {
                const filterBtns = table.closest('.dashboard-card')?.querySelectorAll('.filter-btn');
                if (!filterBtns) return;
                
                filterBtns.forEach(btn => {
                    btn.addEventListener('click', function() {
                        filterBtns.forEach(b => b.classList.remove('active'));
                        this.classList.add('active');
                        
                        const filter = this.dataset.filter;
                        table.querySelectorAll('.link-row:not(.link-header)').forEach(row => {
                            const status = row.dataset.status || '';
                            if (filter === 'all' || status.includes(filter)) {
                                row.style.display = '';
                            } else {
                                row.style.display = 'none';
                            }
                        });
                    });
                });
            });
        }
    };

    // Make LinkButtons accessible globally
    window.LinkButtons = LinkButtons;


    // =====================================================
    // WALLET BUTTONS (Withdraw, View History)
    // =====================================================

    const WalletButtons = {
        init: function() {
            // Withdraw Funds button
            document.querySelectorAll('.wallet-btn-primary, .wallet-btn').forEach(btn => {
                if (btn.textContent.includes('Withdraw')) {
                    btn.addEventListener('click', () => this.openWithdrawModal());
                }
            });

            // View History button
            document.querySelectorAll('.wallet-btn-outline, .wallet-btn').forEach(btn => {
                if (btn.textContent.includes('History')) {
                    btn.addEventListener('click', () => this.viewHistory());
                }
            });

            // View All link in transactions
            document.querySelectorAll('.dashboard-card-action').forEach(link => {
                if (link.textContent.includes('View All')) {
                    link.addEventListener('click', (e) => {
                        e.preventDefault();
                        this.viewHistory();
                    });
                }
            });
        },

        openWithdrawModal: function() {
            const balance = document.querySelector('.wallet-amount')?.textContent || '$4,285.50';
            
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.style.display = 'flex';
            modal.innerHTML = `
                <div class="modal-content" style="max-width: 450px;">
                    <div class="modal-header">
                        <h3>💰 Withdraw Funds</h3>
                        <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div style="text-align: center; padding: 1.5rem; background: linear-gradient(135deg, rgba(139, 92, 246, 0.2), rgba(34, 197, 94, 0.2)); border-radius: var(--radius); margin-bottom: 1.5rem;">
                            <div style="font-size: 0.85rem; color: var(--muted-foreground);">Available Balance</div>
                            <div style="font-size: 2rem; font-weight: 700; color: var(--primary);">${balance}</div>
                        </div>
                        
                        <div class="form-group">
                            <label>Withdrawal Amount</label>
                            <div style="position: relative;">
                                <span style="position: absolute; left: 1rem; top: 50%; transform: translateY(-50%); color: var(--muted-foreground);">$</span>
                                <input type="number" id="withdrawAmount" placeholder="0.00" min="50" step="0.01" style="padding-left: 2rem;">
                            </div>
                            <small style="color: var(--muted-foreground);">Minimum withdrawal: $50.00</small>
                        </div>
                        
                        <div class="form-group">
                            <label>Withdrawal Method</label>
                            <select id="withdrawMethod">
                                <option value="bank">Bank Account (****4582 • Chase Bank)</option>
                                <option value="paypal">PayPal (atha***@gmail.com)</option>
                            </select>
                        </div>
                        
                        <div style="padding: 1rem; background: var(--secondary); border-radius: var(--radius); margin-top: 1rem;">
                            <div style="display: flex; justify-content: space-between; margin-bottom: 0.5rem;">
                                <span style="color: var(--muted-foreground);">Processing Fee</span>
                                <span>$0.00</span>
                            </div>
                            <div style="display: flex; justify-content: space-between; font-weight: 600;">
                                <span>You'll Receive</span>
                                <span id="withdrawReceive">$0.00</span>
                            </div>
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="this.closest('.modal').remove()">Cancel</button>
                        <button class="btn btn-primary" onclick="WalletButtons.processWithdrawal(this)">Withdraw</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            
            // Update receive amount on input
            const amountInput = modal.querySelector('#withdrawAmount');
            const receiveSpan = modal.querySelector('#withdrawReceive');
            amountInput.addEventListener('input', () => {
                const amount = parseFloat(amountInput.value) || 0;
                receiveSpan.textContent = '$' + amount.toFixed(2);
            });
            
            modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
        },

        processWithdrawal: function(btn) {
            const modal = btn.closest('.modal');
            const amount = parseFloat(modal.querySelector('#withdrawAmount').value);
            
            if (!amount || amount < 50) {
                if (window.showToast) {
                    window.showToast('Minimum withdrawal amount is $50.00', 'error');
                }
                if (window.Interactions) {
                    window.Interactions.shake(modal.querySelector('#withdrawAmount'));
                }
                return;
            }
            
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner-small"></span> Processing...';
            
            setTimeout(() => {
                modal.remove();
                
                if (window.showToast) {
                    window.showToast(`✓ Withdrawal of $${amount.toFixed(2)} initiated! Processing in 1-3 business days.`, 'success');
                }
                
                if (window.Confetti) {
                    window.Confetti.launch({ particleCount: 40 });
                }
                
                if (window.Particles) {
                    window.Particles.moneyRain(1500);
                }
            }, 2000);
        },

        viewHistory: function() {
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.style.display = 'flex';
            modal.innerHTML = `
                <div class="modal-content" style="max-width: 600px;">
                    <div class="modal-header">
                        <h3>📜 Transaction History</h3>
                        <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
                    </div>
                    <div class="modal-body" style="max-height: 400px; overflow-y: auto;">
                        <div class="transactions-list">
                            ${this.generateTransactionHistory()}
                        </div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="WalletButtons.exportHistory()">Export CSV</button>
                        <button class="btn btn-primary" onclick="this.closest('.modal').remove()">Close</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
        },

        generateTransactionHistory: function() {
            const transactions = [
                { type: 'income', title: 'Commission from Amazon', date: 'Dec 28, 2025', amount: '+$45.00' },
                { type: 'income', title: 'Commission from Jumia', date: 'Dec 27, 2025', amount: '+$32.50' },
                { type: 'withdrawal', title: 'Withdrawal to Bank', date: 'Dec 25, 2025', amount: '-$500.00' },
                { type: 'income', title: 'Commission from Hostinger', date: 'Dec 24, 2025', amount: '+$120.00' },
                { type: 'income', title: 'Commission from Canva', date: 'Dec 23, 2025', amount: '+$36.00' },
                { type: 'income', title: 'Referral Bonus', date: 'Dec 22, 2025', amount: '+$25.00' },
                { type: 'income', title: 'Commission from Shopify', date: 'Dec 21, 2025', amount: '+$150.00' },
                { type: 'withdrawal', title: 'Withdrawal to PayPal', date: 'Dec 20, 2025', amount: '-$300.00' },
            ];
            
            return transactions.map(t => `
                <div class="transaction-item" style="display: flex; align-items: center; padding: 1rem; border-bottom: 1px solid var(--border);">
                    <div class="transaction-icon ${t.type}" style="width: 40px; height: 40px; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 1rem; background: ${t.type === 'income' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(239, 68, 68, 0.2)'}; color: ${t.type === 'income' ? '#22c55e' : '#ef4444'};">
                        ${t.type === 'income' ? '↑' : '↓'}
                    </div>
                    <div style="flex: 1;">
                        <div style="font-weight: 500;">${t.title}</div>
                        <div style="font-size: 0.8rem; color: var(--muted-foreground);">${t.date}</div>
                    </div>
                    <div style="font-weight: 600; color: ${t.type === 'income' ? '#22c55e' : '#ef4444'};">${t.amount}</div>
                </div>
            `).join('');
        },

        exportHistory: function() {
            if (window.showToast) {
                window.showToast('📥 Transaction history exported!', 'success');
            }
        }
    };

    window.WalletButtons = WalletButtons;

    // =====================================================
    // PAYOUT BUTTONS (Add Method, Set Primary, Export)
    // =====================================================

    const PayoutButtons = {
        init: function() {
            // Add Method button
            document.querySelectorAll('.btn').forEach(btn => {
                if (btn.textContent.includes('Add Method')) {
                    btn.addEventListener('click', () => this.openAddMethodModal());
                }
            });

            // Set Primary buttons
            document.querySelectorAll('.payout-method .btn-outline').forEach(btn => {
                if (btn.textContent.includes('Set Primary')) {
                    btn.addEventListener('click', (e) => this.setPrimary(e));
                }
            });

            // Export CSV link
            document.querySelectorAll('.dashboard-card-action').forEach(link => {
                if (link.textContent.includes('Export CSV')) {
                    link.addEventListener('click', (e) => {
                        e.preventDefault();
                        this.exportCSV();
                    });
                }
            });
        },

        openAddMethodModal: function() {
            const modal = document.createElement('div');
            modal.className = 'modal';
            modal.style.display = 'flex';
            modal.innerHTML = `
                <div class="modal-content" style="max-width: 450px;">
                    <div class="modal-header">
                        <h3>➕ Add Payment Method</h3>
                        <button class="modal-close" onclick="this.closest('.modal').remove()">&times;</button>
                    </div>
                    <div class="modal-body">
                        <div class="form-group">
                            <label>Payment Method Type</label>
                            <select id="methodType" onchange="PayoutButtons.updateMethodForm(this.value)">
                                <option value="">Select method...</option>
                                <option value="bank">Bank Account</option>
                                <option value="paypal">PayPal</option>
                                <option value="crypto">Cryptocurrency</option>
                                <option value="mobile">Mobile Money</option>
                            </select>
                        </div>
                        
                        <div id="methodFormFields"></div>
                    </div>
                    <div class="modal-footer">
                        <button class="btn btn-outline" onclick="this.closest('.modal').remove()">Cancel</button>
                        <button class="btn btn-primary" onclick="PayoutButtons.saveMethod(this)" disabled id="saveMethodBtn">Add Method</button>
                    </div>
                </div>
            `;
            
            document.body.appendChild(modal);
            modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
        },

        updateMethodForm: function(type) {
            const container = document.getElementById('methodFormFields');
            const saveBtn = document.getElementById('saveMethodBtn');
            
            let html = '';
            
            switch(type) {
                case 'bank':
                    html = `
                        <div class="form-group">
                            <label>Bank Name</label>
                            <input type="text" placeholder="e.g., Chase Bank">
                        </div>
                        <div class="form-group">
                            <label>Account Holder Name</label>
                            <input type="text" placeholder="Full name on account">
                        </div>
                        <div class="form-group">
                            <label>Account Number</label>
                            <input type="text" placeholder="Account number">
                        </div>
                        <div class="form-group">
                            <label>Routing Number</label>
                            <input type="text" placeholder="Routing number">
                        </div>
                    `;
                    break;
                case 'paypal':
                    html = `
                        <div class="form-group">
                            <label>PayPal Email</label>
                            <input type="email" placeholder="your@email.com">
                        </div>
                    `;
                    break;
                case 'crypto':
                    html = `
                        <div class="form-group">
                            <label>Cryptocurrency</label>
                            <select>
                                <option>Bitcoin (BTC)</option>
                                <option>Ethereum (ETH)</option>
                                <option>USDT (TRC20)</option>
                                <option>USDC</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Wallet Address</label>
                            <input type="text" placeholder="Your wallet address">
                        </div>
                    `;
                    break;
                case 'mobile':
                    html = `
                        <div class="form-group">
                            <label>Mobile Money Provider</label>
                            <select>
                                <option>M-Pesa</option>
                                <option>MTN Mobile Money</option>
                                <option>Airtel Money</option>
                                <option>Orange Money</option>
                            </select>
                        </div>
                        <div class="form-group">
                            <label>Phone Number</label>
                            <input type="tel" placeholder="+1234567890">
                        </div>
                    `;
                    break;
            }
            
            container.innerHTML = html;
            saveBtn.disabled = !type;
        },

        saveMethod: function(btn) {
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner-small"></span> Adding...';
            
            setTimeout(() => {
                btn.closest('.modal').remove();
                
                if (window.showToast) {
                    window.showToast('✓ Payment method added successfully!', 'success');
                }
            }, 1500);
        },

        setPrimary: function(e) {
            const btn = e.target;
            const method = btn.closest('.payout-method');
            const methodName = method.querySelector('.payout-method-name').textContent;
            
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner-small"></span>';
            
            setTimeout(() => {
                // Remove primary from all
                document.querySelectorAll('.payout-method').forEach(m => {
                    m.classList.remove('active');
                    const badge = m.querySelector('.payout-method-badge');
                    if (badge) badge.remove();
                    
                    const existingBtn = m.querySelector('.btn-outline');
                    if (!existingBtn) {
                        const newBtn = document.createElement('button');
                        newBtn.className = 'btn btn-outline btn-sm';
                        newBtn.textContent = 'Set Primary';
                        newBtn.addEventListener('click', (e) => PayoutButtons.setPrimary(e));
                        m.appendChild(newBtn);
                    }
                });
                
                // Set this as primary
                method.classList.add('active');
                btn.remove();
                
                const badge = document.createElement('span');
                badge.className = 'payout-method-badge';
                badge.textContent = 'Primary';
                method.appendChild(badge);
                
                if (window.showToast) {
                    window.showToast(`✓ ${methodName} set as primary payment method`, 'success');
                }
            }, 1000);
        },

        exportCSV: function() {
            // Generate CSV content
            const headers = ['Date', 'Amount', 'Method', 'Status', 'Reference'];
            const rows = [
                ['Dec 1, 2025', '$500.00', 'Bank Account', 'Completed', 'PAY-2025120001'],
                ['Nov 1, 2025', '$750.00', 'Bank Account', 'Completed', 'PAY-2025110001'],
                ['Oct 1, 2025', '$620.00', 'PayPal', 'Completed', 'PAY-2025100001'],
                ['Sep 1, 2025', '$480.00', 'Bank Account', 'Completed', 'PAY-2025090001'],
                ['Aug 1, 2025', '$385.00', 'Bank Account', 'Completed', 'PAY-2025080001'],
            ];
            
            let csv = headers.join(',') + '\n';
            rows.forEach(row => {
                csv += row.join(',') + '\n';
            });
            
            // Download
            const blob = new Blob([csv], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'novamo-payouts-' + new Date().toISOString().split('T')[0] + '.csv';
            a.click();
            window.URL.revokeObjectURL(url);
            
            if (window.showToast) {
                window.showToast('📥 Payout history exported to CSV!', 'success');
            }
        }
    };

    window.PayoutButtons = PayoutButtons;


    // =====================================================
    // SEARCH FUNCTIONALITY
    // =====================================================

    const SearchButtons = {
        init: function() {
            document.querySelectorAll('.dashboard-search input, .admin-search input').forEach(input => {
                input.addEventListener('input', debounce((e) => this.handleSearch(e), 300));
                input.addEventListener('keydown', (e) => {
                    if (e.key === 'Escape') {
                        input.value = '';
                        this.clearSearch();
                    }
                });
            });
        },

        handleSearch: function(e) {
            const query = e.target.value.toLowerCase().trim();
            const page = this.detectPage();
            
            if (!query) {
                this.clearSearch();
                return;
            }
            
            switch(page) {
                case 'programs':
                    this.searchPrograms(query);
                    break;
                case 'links':
                    this.searchLinks(query);
                    break;
                case 'wallet':
                case 'payouts':
                    this.searchTransactions(query);
                    break;
                default:
                    this.globalSearch(query);
            }
        },

        detectPage: function() {
            const path = window.location.pathname;
            if (path.includes('programs')) return 'programs';
            if (path.includes('links')) return 'links';
            if (path.includes('wallet')) return 'wallet';
            if (path.includes('payouts')) return 'payouts';
            return 'dashboard';
        },

        searchPrograms: function(query) {
            document.querySelectorAll('.program-card').forEach(card => {
                const name = card.querySelector('h3')?.textContent.toLowerCase() || '';
                const category = card.querySelector('.program-card-category')?.textContent.toLowerCase() || '';
                const tags = Array.from(card.querySelectorAll('.program-tag')).map(t => t.textContent.toLowerCase()).join(' ');
                
                if (name.includes(query) || category.includes(query) || tags.includes(query)) {
                    card.style.display = '';
                    card.style.animation = 'fadeIn 0.3s ease';
                } else {
                    card.style.display = 'none';
                }
            });
        },

        searchLinks: function(query) {
            document.querySelectorAll('.link-row:not(.link-header)').forEach(row => {
                const name = row.querySelector('.link-name')?.textContent.toLowerCase() || '';
                const url = row.querySelector('.link-url')?.textContent.toLowerCase() || '';
                const program = row.querySelector('.link-program')?.textContent.toLowerCase() || '';
                
                if (name.includes(query) || url.includes(query) || program.includes(query)) {
                    row.style.display = '';
                } else {
                    row.style.display = 'none';
                }
            });
        },

        searchTransactions: function(query) {
            document.querySelectorAll('.transaction-item, .payout-row:not(.payout-header)').forEach(item => {
                const text = item.textContent.toLowerCase();
                if (text.includes(query)) {
                    item.style.display = '';
                } else {
                    item.style.display = 'none';
                }
            });
        },

        globalSearch: function(query) {
            // Search across all visible content
            document.querySelectorAll('.dashboard-card, .stat-card, .program-card').forEach(card => {
                const text = card.textContent.toLowerCase();
                if (text.includes(query)) {
                    card.style.opacity = '1';
                    card.style.transform = 'scale(1)';
                } else {
                    card.style.opacity = '0.3';
                    card.style.transform = 'scale(0.98)';
                }
            });
        },

        clearSearch: function() {
            document.querySelectorAll('.program-card, .link-row, .transaction-item, .payout-row, .dashboard-card, .stat-card').forEach(el => {
                el.style.display = '';
                el.style.opacity = '';
                el.style.transform = '';
            });
        }
    };

    // Debounce helper
    function debounce(func, wait) {
        let timeout;
        return function(...args) {
            clearTimeout(timeout);
            timeout = setTimeout(() => func.apply(this, args), wait);
        };
    }

    // =====================================================
    // USER MENU DROPDOWN
    // =====================================================

    const UserMenuButtons = {
        init: function() {
            document.querySelectorAll('.user-menu').forEach(menu => {
                menu.style.cursor = 'pointer';
                menu.addEventListener('click', (e) => this.toggleMenu(e, menu));
            });
            
            // Close on outside click
            document.addEventListener('click', (e) => {
                if (!e.target.closest('.user-menu')) {
                    this.closeAllMenus();
                }
            });
        },

        toggleMenu: function(e, menu) {
            e.stopPropagation();
            
            let dropdown = menu.querySelector('.user-dropdown');
            
            if (!dropdown) {
                dropdown = document.createElement('div');
                dropdown.className = 'user-dropdown';
                dropdown.innerHTML = `
                    <a href="dashboard-settings.html" class="user-dropdown-item">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
                        Settings
                    </a>
                    <a href="dashboard-achievements.html" class="user-dropdown-item">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89 17 22l-5-3-5 3 1.523-9.11"/></svg>
                        Achievements
                    </a>
                    <div class="user-dropdown-divider"></div>
                    <a href="index.html" class="user-dropdown-item logout">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>
                        Logout
                    </a>
                `;
                menu.appendChild(dropdown);
                
                // Style the dropdown
                dropdown.style.cssText = `
                    position: absolute;
                    top: 100%;
                    right: 0;
                    margin-top: 0.5rem;
                    background: var(--card);
                    border: 1px solid var(--border);
                    border-radius: var(--radius);
                    box-shadow: 0 10px 40px rgba(0,0,0,0.3);
                    min-width: 200px;
                    z-index: 1000;
                    opacity: 0;
                    transform: translateY(-10px);
                    transition: all 0.2s ease;
                    pointer-events: none;
                `;
                
                menu.style.position = 'relative';
            }
            
            const isOpen = dropdown.classList.contains('active');
            this.closeAllMenus();
            
            if (!isOpen) {
                dropdown.classList.add('active');
                dropdown.style.opacity = '1';
                dropdown.style.transform = 'translateY(0)';
                dropdown.style.pointerEvents = 'auto';
            }
        },

        closeAllMenus: function() {
            document.querySelectorAll('.user-dropdown').forEach(d => {
                d.classList.remove('active');
                d.style.opacity = '0';
                d.style.transform = 'translateY(-10px)';
                d.style.pointerEvents = 'none';
            });
        }
    };

    // =====================================================
    // QUICK ACTION BUTTONS (Dashboard)
    // =====================================================

    const QuickActionButtons = {
        init: function() {
            // Sound toggle
            document.querySelectorAll('[data-action="toggle-sound"]').forEach(btn => {
                btn.addEventListener('click', () => this.toggleSound(btn));
            });
            
            // Quick action cards
            document.querySelectorAll('.quick-action-card, .action-card').forEach(card => {
                card.style.cursor = 'pointer';
                card.addEventListener('click', () => {
                    const link = card.querySelector('a');
                    if (link) {
                        window.location.href = link.href;
                    }
                });
            });
        },

        toggleSound: function(btn) {
            const isMuted = localStorage.getItem('novamo_sound_muted') === 'true';
            localStorage.setItem('novamo_sound_muted', !isMuted);
            
            btn.classList.toggle('muted', !isMuted);
            
            if (window.showToast) {
                window.showToast(isMuted ? '🔊 Sound enabled' : '🔇 Sound muted', 'info');
            }
        }
    };

    // =====================================================
    // ADMIN BUTTONS
    // =====================================================

    const AdminButtons = {
        init: function() {
            // Approve/Reject user buttons
            document.querySelectorAll('.admin-action-btn').forEach(btn => {
                const title = btn.getAttribute('title') || btn.textContent;
                
                if (title.includes('Approve')) {
                    btn.addEventListener('click', (e) => this.approveUser(e));
                } else if (title.includes('Reject') || title.includes('Ban')) {
                    btn.addEventListener('click', (e) => this.rejectUser(e));
                } else if (title.includes('View') || title.includes('Details')) {
                    btn.addEventListener('click', (e) => this.viewDetails(e));
                }
            });
            
            // Bulk action buttons
            document.querySelectorAll('.bulk-action-btn').forEach(btn => {
                btn.addEventListener('click', (e) => this.bulkAction(e));
            });
            
            // Export buttons
            document.querySelectorAll('.export-btn, [data-action="export"]').forEach(btn => {
                btn.addEventListener('click', () => this.exportData());
            });
        },

        approveUser: function(e) {
            const btn = e.target.closest('button');
            const row = btn.closest('tr, .user-row, .item-row');
            
            btn.disabled = true;
            btn.innerHTML = '<span class="spinner-small"></span>';
            
            setTimeout(() => {
                if (window.showToast) {
                    window.showToast('✓ User approved successfully', 'success');
                }
                
                // Update status badge if exists
                const badge = row?.querySelector('.status-badge');
                if (badge) {
                    badge.className = 'status-badge approved';
                    badge.textContent = 'Approved';
                }
                
                btn.innerHTML = '✓';
                btn.style.background = '#22c55e';
                btn.style.color = 'white';
            }, 1000);
        },

        rejectUser: function(e) {
            const btn = e.target.closest('button');
            
            if (confirm('Are you sure you want to reject/ban this user?')) {
                btn.disabled = true;
                btn.innerHTML = '<span class="spinner-small"></span>';
                
                setTimeout(() => {
                    if (window.showToast) {
                        window.showToast('User rejected', 'warning');
                    }
                    
                    const row = btn.closest('tr, .user-row, .item-row');
                    if (row) {
                        row.style.opacity = '0.5';
                    }
                    
                    btn.innerHTML = '✕';
                    btn.style.background = '#ef4444';
                    btn.style.color = 'white';
                }, 1000);
            }
        },

        viewDetails: function(e) {
            const row = e.target.closest('tr, .user-row, .item-row');
            const name = row?.querySelector('.user-name, .item-name, td:first-child')?.textContent || 'Item';
            
            if (window.showToast) {
                window.showToast(`Viewing details for: ${name}`, 'info');
            }
        },

        bulkAction: function(e) {
            const action = e.target.dataset.action || 'process';
            const selected = document.querySelectorAll('input[type="checkbox"]:checked').length;
            
            if (selected === 0) {
                if (window.showToast) {
                    window.showToast('Please select items first', 'warning');
                }
                return;
            }
            
            if (window.showToast) {
                window.showToast(`Processing ${selected} items...`, 'info');
            }
            
            setTimeout(() => {
                if (window.showToast) {
                    window.showToast(`✓ ${selected} items processed successfully`, 'success');
                }
            }, 1500);
        },

        exportData: function() {
            if (window.showToast) {
                window.showToast('📥 Exporting data...', 'info');
            }
            
            setTimeout(() => {
                if (window.showToast) {
                    window.showToast('✓ Data exported successfully', 'success');
                }
            }, 1500);
        }
    };

    // =====================================================
    // INITIALIZE ALL BUTTON HANDLERS
    // =====================================================

    function initAllButtons() {
        ProgramButtons.init();
        LinkButtons.init();
        WalletButtons.init();
        PayoutButtons.init();
        SearchButtons.init();
        UserMenuButtons.init();
        QuickActionButtons.init();
        AdminButtons.init();
        
        console.log('🔘 Novamo Button System initialized');
    }

    // Initialize on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAllButtons);
    } else {
        initAllButtons();
    }

    // Re-initialize on dynamic content load
    window.reinitButtons = initAllButtons;

})();


// =====================================================
// ADMIN USER MANAGEMENT BUTTONS
// =====================================================

const AdminUserButtons = {
    init: function() {
        // Edit user buttons
        document.querySelectorAll('.admin-action-btn.edit').forEach(btn => {
            btn.addEventListener('click', (e) => this.editUser(e));
        });

        // Approve/Success buttons
        document.querySelectorAll('.admin-action-btn.success').forEach(btn => {
            btn.addEventListener('click', (e) => this.approveUser(e));
        });

        // Ban/Danger buttons
        document.querySelectorAll('.admin-action-btn.danger').forEach(btn => {
            btn.addEventListener('click', (e) => this.banUser(e));
        });

        // Pagination buttons
        document.querySelectorAll('.admin-pagination-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handlePagination(e));
        });

        // Add User form submit
        const addUserForm = document.getElementById('addUserForm');
        if (addUserForm) {
            const submitBtn = addUserForm.closest('.admin-modal')?.querySelector('.admin-btn-primary');
            if (submitBtn) {
                submitBtn.addEventListener('click', (e) => this.createUser(e));
            }
        }
    },

    editUser: function(e) {
        const row = e.target.closest('tr');
        const name = row.querySelector('.admin-user-cell-name')?.textContent || 'User';
        const email = row.querySelector('.admin-user-cell-email')?.textContent || '';
        const role = row.querySelector('.admin-role-badge')?.textContent || 'Affiliate';
        const level = row.querySelector('.admin-level-badge')?.textContent || 'Bronze';
        const status = row.querySelector('.admin-status-badge')?.textContent || 'Active';

        const modal = document.createElement('div');
        modal.className = 'admin-modal-overlay active';
        modal.innerHTML = `
            <div class="admin-modal">
                <div class="admin-modal-header">
                    <h3 class="admin-modal-title">Edit User</h3>
                    <button class="admin-modal-close" onclick="this.closest('.admin-modal-overlay').remove()">
                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" x2="6" y1="6" y2="18"/><line x1="6" x2="18" y1="6" y2="18"/></svg>
                    </button>
                </div>
                <div class="admin-modal-body">
                    <div class="form-group">
                        <label class="form-label">Name</label>
                        <input type="text" class="form-input" value="${name}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Email</label>
                        <input type="email" class="form-input" value="${email}">
                    </div>
                    <div class="form-group">
                        <label class="form-label">Role</label>
                        <select class="form-input">
                            <option ${role === 'Affiliate' ? 'selected' : ''}>Affiliate</option>
                            <option ${role === 'Business' ? 'selected' : ''}>Business</option>
                            <option ${role === 'Admin' ? 'selected' : ''}>Admin</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Level</label>
                        <select class="form-input">
                            <option ${level === 'Bronze' ? 'selected' : ''}>Bronze</option>
                            <option ${level === 'Silver' ? 'selected' : ''}>Silver</option>
                            <option ${level === 'Gold' ? 'selected' : ''}>Gold</option>
                            <option ${level === 'Platinum' ? 'selected' : ''}>Platinum</option>
                            <option ${level === 'Diamond' ? 'selected' : ''}>Diamond</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label class="form-label">Status</label>
                        <select class="form-input">
                            <option ${status === 'Active' ? 'selected' : ''}>Active</option>
                            <option ${status === 'Pending' ? 'selected' : ''}>Pending</option>
                            <option ${status === 'Suspended' ? 'selected' : ''}>Suspended</option>
                        </select>
                    </div>
                </div>
                <div class="admin-modal-footer">
                    <button class="admin-btn admin-btn-secondary" onclick="this.closest('.admin-modal-overlay').remove()">Cancel</button>
                    <button class="admin-btn admin-btn-primary" onclick="AdminUserButtons.saveUser(this)">Save Changes</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.remove();
        });
    },

    saveUser: function(btn) {
        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-small"></span> Saving...';

        setTimeout(() => {
            btn.closest('.admin-modal-overlay').remove();
            if (window.showToast) {
                window.showToast('✓ User updated successfully', 'success');
            }
        }, 1000);
    },

    approveUser: function(e) {
        const btn = e.target.closest('button');
        const row = btn.closest('tr');
        const name = row.querySelector('.admin-user-cell-name')?.textContent || 'User';

        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-small"></span>';

        setTimeout(() => {
            // Update status badge
            const statusBadge = row.querySelector('.admin-status-badge');
            if (statusBadge) {
                statusBadge.className = 'admin-status-badge active';
                statusBadge.textContent = 'Active';
            }

            // Replace approve button with edit button
            const actionsDiv = btn.closest('.admin-actions');
            btn.remove();

            if (window.showToast) {
                window.showToast(`✓ ${name} has been approved`, 'success');
            }

            if (window.Confetti) {
                window.Confetti.launch({ particleCount: 30 });
            }
        }, 1000);
    },

    banUser: function(e) {
        const btn = e.target.closest('button');
        const row = btn.closest('tr');
        const name = row.querySelector('.admin-user-cell-name')?.textContent || 'User';

        if (!confirm(`Are you sure you want to ban ${name}? This action can be reversed.`)) {
            return;
        }

        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-small"></span>';

        setTimeout(() => {
            // Update status badge
            const statusBadge = row.querySelector('.admin-status-badge');
            if (statusBadge) {
                statusBadge.className = 'admin-status-badge suspended';
                statusBadge.textContent = 'Suspended';
            }

            // Dim the row
            row.style.opacity = '0.5';

            btn.innerHTML = '✕';
            btn.disabled = false;

            if (window.showToast) {
                window.showToast(`${name} has been suspended`, 'warning');
            }
        }, 1000);
    },

    handlePagination: function(e) {
        const btn = e.target;
        const text = btn.textContent.trim();

        // Update active state
        document.querySelectorAll('.admin-pagination-btn').forEach(b => {
            b.classList.remove('active');
        });

        if (!isNaN(text)) {
            btn.classList.add('active');
        }

        if (window.showToast) {
            window.showToast(`Loading page ${text}...`, 'info');
        }
    },

    createUser: function(e) {
        e.preventDefault();
        const btn = e.target;
        const form = document.getElementById('addUserForm');

        // Basic validation
        const inputs = form.querySelectorAll('input[required]');
        let valid = true;
        inputs.forEach(input => {
            if (!input.value.trim()) {
                valid = false;
                input.style.borderColor = '#ef4444';
            } else {
                input.style.borderColor = '';
            }
        });

        if (!valid) {
            if (window.showToast) {
                window.showToast('Please fill in all required fields', 'error');
            }
            return;
        }

        btn.disabled = true;
        btn.innerHTML = '<span class="spinner-small"></span> Creating...';

        setTimeout(() => {
            // Close modal
            if (typeof closeModal === 'function') {
                closeModal();
            } else {
                document.getElementById('modal')?.classList.remove('active');
            }

            btn.disabled = false;
            btn.textContent = 'Create User';
            form.reset();

            if (window.showToast) {
                window.showToast('✓ User created successfully', 'success');
            }

            if (window.Confetti) {
                window.Confetti.launch({ particleCount: 40 });
            }
        }, 1500);
    }
};

window.AdminUserButtons = AdminUserButtons;

// Initialize admin buttons on load
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => AdminUserButtons.init());
} else {
    AdminUserButtons.init();
}
