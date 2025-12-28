/**
 * Novamo AI Chatbot
 * Support assistant, smart suggestions, FAQ bot
 */

(function() {
    'use strict';

    // =====================================================
    // CHATBOT CLASS
    // =====================================================

    class Chatbot {
        constructor(options = {}) {
            this.container = null;
            this.isOpen = false;
            this.messages = [];
            this.isTyping = false;
            this.context = [];
            this.userName = options.userName || 'User';
            this.botName = options.botName || 'Nova';
            this.apiEndpoint = options.apiEndpoint || '/back_end/api/chatbot.php';
            
            // Knowledge base for offline/fallback responses
            this.knowledgeBase = this.initKnowledgeBase();
        }

        // Initialize knowledge base
        initKnowledgeBase() {
            return {
                greetings: {
                    patterns: ['hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'],
                    responses: [
                        `Hi there! 👋 I'm ${this.botName}, your Novamo assistant. How can I help you today?`,
                        `Hello! Welcome to Novamo. What can I assist you with?`,
                        `Hey! Great to see you. Need help with anything?`
                    ]
                },
                earnings: {
                    patterns: ['how much can i earn', 'earnings', 'make money', 'income', 'salary'],
                    responses: [
                        `Great question! 💰 Earnings vary based on your audience and effort. Our top affiliates earn $10,000+ monthly! Most beginners start earning within their first week. Would you like tips on maximizing your earnings?`,
                        `Your earning potential is unlimited! It depends on your niche, audience size, and promotion strategy. Check out our Academy for proven strategies to boost your income.`
                    ]
                },
                getStarted: {
                    patterns: ['how to start', 'get started', 'begin', 'new here', 'first time'],
                    responses: [
                        `Welcome aboard! 🚀 Here's how to get started:\n\n1. **Browse Programs** - Find brands you love\n2. **Join Programs** - Apply with one click\n3. **Get Links** - Create trackable affiliate links\n4. **Share & Earn** - Promote and earn commissions!\n\nWant me to guide you through any of these steps?`
                    ]
                },
                programs: {
                    patterns: ['programs', 'brands', 'companies', 'affiliate program', 'join program'],
                    responses: [
                        `We have 500+ affiliate programs across various categories! 🏪\n\n• E-commerce (Amazon, Jumia)\n• Tech & Software\n• Fashion & Beauty\n• Health & Fitness\n• Finance & Crypto\n\nGo to **Programs** in your dashboard to browse and join. Need help finding the right programs for your niche?`
                    ]
                },
                payments: {
                    patterns: ['payment', 'payout', 'withdraw', 'get paid', 'money', 'bank'],
                    responses: [
                        `We offer multiple payout methods! 💳\n\n• PayPal\n• Bank Transfer\n• Mobile Money\n• Cryptocurrency\n\n**Minimum payout:** $50\n**Payment schedule:** Weekly or Monthly\n\nGo to **Wallet** to set up your preferred payment method.`
                    ]
                },
                links: {
                    patterns: ['link', 'affiliate link', 'tracking', 'create link', 'share'],
                    responses: [
                        `Creating affiliate links is easy! 🔗\n\n1. Go to **My Links** in your dashboard\n2. Click **Create New Link**\n3. Choose the program and product\n4. Customize your link (optional)\n5. Copy and share!\n\nAll clicks and conversions are tracked automatically.`
                    ]
                },
                support: {
                    patterns: ['help', 'support', 'contact', 'problem', 'issue', 'not working'],
                    responses: [
                        `I'm here to help! 🤝 For quick assistance:\n\n• Check our **FAQ** section\n• Visit the **Academy** for tutorials\n• Email: support@novamo.com\n• Live chat: Available 24/7\n\nWhat specific issue are you facing?`
                    ]
                },
                commission: {
                    patterns: ['commission', 'rate', 'percentage', 'how much per sale'],
                    responses: [
                        `Commission rates vary by program! 📊\n\n• **E-commerce:** 1-10% per sale\n• **Software/SaaS:** 20-50% recurring\n• **Finance:** $50-500 per lead\n• **Courses:** 30-50% per sale\n\nHigher-ticket items = higher commissions! Check each program's details for exact rates.`
                    ]
                },
                thanks: {
                    patterns: ['thank', 'thanks', 'appreciate', 'helpful'],
                    responses: [
                        `You're welcome! 😊 Happy to help. Is there anything else you'd like to know?`,
                        `Glad I could assist! Feel free to ask if you have more questions.`,
                        `Anytime! Good luck with your affiliate journey! 🚀`
                    ]
                },
                bye: {
                    patterns: ['bye', 'goodbye', 'see you', 'later'],
                    responses: [
                        `Goodbye! 👋 Best of luck with your affiliate marketing. Come back anytime!`,
                        `See you later! Remember, I'm here 24/7 if you need help.`
                    ]
                }
            };
        }

        // Create chatbot UI
        create() {
            if (this.container) return;

            this.container = document.createElement('div');
            this.container.className = 'chatbot-container';
            this.container.innerHTML = `
                <button class="chatbot-trigger" aria-label="Open chat">
                    <svg class="chatbot-icon-open" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
                    </svg>
                    <svg class="chatbot-icon-close" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                    <span class="chatbot-badge">1</span>
                </button>
                <div class="chatbot-window">
                    <div class="chatbot-header">
                        <div class="chatbot-header-info">
                            <div class="chatbot-avatar">🤖</div>
                            <div>
                                <div class="chatbot-name">${this.botName}</div>
                                <div class="chatbot-status"><span class="status-dot"></span>Online</div>
                            </div>
                        </div>
                        <button class="chatbot-minimize" aria-label="Minimize">−</button>
                    </div>
                    <div class="chatbot-messages"></div>
                    <div class="chatbot-suggestions"></div>
                    <div class="chatbot-input-area">
                        <input type="text" class="chatbot-input" placeholder="Type your message..." autocomplete="off">
                        <button class="chatbot-send" aria-label="Send">
                            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
                            </svg>
                        </button>
                    </div>
                </div>
            `;

            document.body.appendChild(this.container);
            this.bindEvents();
            
            // Show welcome message after delay
            setTimeout(() => this.showWelcome(), 1000);
        }

        // Bind events
        bindEvents() {
            const trigger = this.container.querySelector('.chatbot-trigger');
            const minimize = this.container.querySelector('.chatbot-minimize');
            const input = this.container.querySelector('.chatbot-input');
            const send = this.container.querySelector('.chatbot-send');

            trigger.addEventListener('click', () => this.toggle());
            minimize.addEventListener('click', () => this.close());
            
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' && input.value.trim()) {
                    this.sendMessage(input.value.trim());
                    input.value = '';
                }
            });

            send.addEventListener('click', () => {
                if (input.value.trim()) {
                    this.sendMessage(input.value.trim());
                    input.value = '';
                }
            });
        }

        // Toggle chatbot
        toggle() {
            this.isOpen ? this.close() : this.open();
        }

        // Open chatbot
        open() {
            this.isOpen = true;
            this.container.classList.add('open');
            this.container.querySelector('.chatbot-badge').style.display = 'none';
            this.container.querySelector('.chatbot-input').focus();
        }

        // Close chatbot
        close() {
            this.isOpen = false;
            this.container.classList.remove('open');
        }

        // Show welcome message
        showWelcome() {
            if (this.messages.length === 0) {
                this.addBotMessage(`Hi! 👋 I'm ${this.botName}, your Novamo assistant. How can I help you today?`);
                this.showSuggestions([
                    'How do I get started?',
                    'How much can I earn?',
                    'How do payments work?'
                ]);
            }
        }

        // Send user message
        async sendMessage(text) {
            this.addUserMessage(text);
            this.showTyping();

            // Get response
            const response = await this.getResponse(text);
            
            this.hideTyping();
            this.addBotMessage(response.message);
            
            if (response.suggestions) {
                this.showSuggestions(response.suggestions);
            }
        }

        // Get response (AI or fallback)
        async getResponse(text) {
            // Try AI endpoint first
            try {
                const response = await fetch(this.apiEndpoint, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ 
                        message: text,
                        context: this.context.slice(-5) // Last 5 messages for context
                    })
                });
                
                if (response.ok) {
                    const data = await response.json();
                    if (data.message) {
                        this.context.push({ role: 'user', content: text });
                        this.context.push({ role: 'assistant', content: data.message });
                        return data;
                    }
                }
            } catch (error) {
                console.log('AI endpoint unavailable, using fallback');
            }

            // Fallback to knowledge base
            return this.getFallbackResponse(text);
        }

        // Get fallback response from knowledge base
        getFallbackResponse(text) {
            const lowerText = text.toLowerCase();
            
            for (const [category, data] of Object.entries(this.knowledgeBase)) {
                for (const pattern of data.patterns) {
                    if (lowerText.includes(pattern)) {
                        const response = data.responses[Math.floor(Math.random() * data.responses.length)];
                        return { message: response };
                    }
                }
            }

            // Default response
            return {
                message: `I'm not sure I understand. Could you rephrase that? Or try one of these topics:`,
                suggestions: ['Getting started', 'Earnings', 'Programs', 'Payments', 'Support']
            };
        }

        // Add user message to chat
        addUserMessage(text) {
            const messagesContainer = this.container.querySelector('.chatbot-messages');
            const message = document.createElement('div');
            message.className = 'chatbot-message user';
            message.innerHTML = `<div class="message-content">${this.escapeHtml(text)}</div>`;
            messagesContainer.appendChild(message);
            this.scrollToBottom();
            this.messages.push({ role: 'user', content: text });
        }

        // Add bot message to chat
        addBotMessage(text) {
            const messagesContainer = this.container.querySelector('.chatbot-messages');
            const message = document.createElement('div');
            message.className = 'chatbot-message bot';
            message.innerHTML = `
                <div class="message-avatar">🤖</div>
                <div class="message-content">${this.formatMessage(text)}</div>
            `;
            messagesContainer.appendChild(message);
            this.scrollToBottom();
            this.messages.push({ role: 'assistant', content: text });
        }

        // Show typing indicator
        showTyping() {
            this.isTyping = true;
            const messagesContainer = this.container.querySelector('.chatbot-messages');
            const typing = document.createElement('div');
            typing.className = 'chatbot-message bot typing-indicator';
            typing.innerHTML = `
                <div class="message-avatar">🤖</div>
                <div class="message-content">
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                    <span class="typing-dot"></span>
                </div>
            `;
            messagesContainer.appendChild(typing);
            this.scrollToBottom();
        }

        // Hide typing indicator
        hideTyping() {
            this.isTyping = false;
            const typing = this.container.querySelector('.typing-indicator');
            if (typing) typing.remove();
        }

        // Show suggestions
        showSuggestions(suggestions) {
            const container = this.container.querySelector('.chatbot-suggestions');
            container.innerHTML = suggestions.map(s => 
                `<button class="chatbot-suggestion">${s}</button>`
            ).join('');

            container.querySelectorAll('.chatbot-suggestion').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.sendMessage(btn.textContent);
                    container.innerHTML = '';
                });
            });
        }

        // Scroll to bottom
        scrollToBottom() {
            const messagesContainer = this.container.querySelector('.chatbot-messages');
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
        }

        // Format message (markdown-like)
        formatMessage(text) {
            return text
                .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                .replace(/\*(.*?)\*/g, '<em>$1</em>')
                .replace(/\n/g, '<br>')
                .replace(/• /g, '&bull; ');
        }

        // Escape HTML
        escapeHtml(text) {
            const div = document.createElement('div');
            div.textContent = text;
            return div.innerHTML;
        }
    }

    // =====================================================
    // SMART SUGGESTIONS
    // =====================================================

    const smartSuggestions = {
        // Get contextual suggestions based on current page
        getPageSuggestions() {
            const path = window.location.pathname;
            
            if (path.includes('dashboard.html')) {
                return ['View my earnings', 'Create new link', 'Find programs'];
            } else if (path.includes('programs')) {
                return ['Best programs for beginners', 'High commission programs', 'How to join'];
            } else if (path.includes('analytics')) {
                return ['Improve conversion rate', 'Best times to post', 'Traffic sources'];
            } else if (path.includes('wallet')) {
                return ['Withdraw funds', 'Payment methods', 'Minimum payout'];
            }
            
            return ['How to get started', 'Earning potential', 'Contact support'];
        },

        // Get suggestions based on user behavior
        getBehaviorSuggestions(userData) {
            const suggestions = [];
            
            if (userData.earnings === 0) {
                suggestions.push('Tips for first sale');
            }
            if (userData.linksCount === 0) {
                suggestions.push('Create your first link');
            }
            if (userData.programsJoined === 0) {
                suggestions.push('Best programs to join');
            }
            
            return suggestions;
        }
    };

    // =====================================================
    // INITIALIZE
    // =====================================================

    function init() {
        // Create chatbot instance
        const user = JSON.parse(localStorage.getItem('novamo_user') || '{}');
        const chatbot = new Chatbot({
            userName: user.firstName || 'User'
        });
        
        // Only show on dashboard pages
        if (window.location.pathname.includes('dashboard') || 
            window.location.pathname.includes('admin')) {
            chatbot.create();
        }

        window.chatbot = chatbot;
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Export
    window.Chatbot = Chatbot;
    window.smartSuggestions = smartSuggestions;

})();
