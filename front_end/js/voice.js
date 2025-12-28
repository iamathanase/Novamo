/**
 * Novamo Voice Commands System
 * "Hey Novamo" wake word + voice commands
 * Uses Web Speech API for recognition and synthesis
 */

(function() {
    'use strict';

    class VoiceAssistant {
        constructor() {
            this.recognition = null;
            this.synthesis = window.speechSynthesis;
            this.isListening = false;
            this.isAwake = false;
            this.wakeTimeout = null;
            this.wakeWord = 'novamo';
            this.commands = this.initCommands();
            this.voiceIndicator = null;
        }

        // Check if speech recognition is supported
        isSupported() {
            return 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;
        }

        init() {
            if (!this.isSupported()) {
                console.log('Voice commands not supported in this browser');
                return false;
            }

            const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
            this.recognition = new SpeechRecognition();
            this.recognition.continuous = true;
            this.recognition.interimResults = true;
            this.recognition.lang = 'en-US';

            this.recognition.onresult = (event) => this.handleResult(event);
            this.recognition.onerror = (event) => this.handleError(event);
            this.recognition.onend = () => this.handleEnd();

            this.createVoiceIndicator();
            console.log('🎤 Novamo Voice Assistant initialized');
            return true;
        }

        // Initialize command patterns
        initCommands() {
            return [
                {
                    patterns: ['show my earnings', 'how much have i earned', 'my earnings', 'total earnings'],
                    action: () => this.showEarnings(),
                    response: 'Here are your earnings'
                },
                {
                    patterns: ['go to dashboard', 'open dashboard', 'show dashboard'],
                    action: () => window.location.href = 'dashboard.html',
                    response: 'Opening your dashboard'
                },
                {
                    patterns: ['go to programs', 'show programs', 'find programs', 'browse programs'],
                    action: () => window.location.href = 'dashboard-programs.html',
                    response: 'Opening affiliate programs'
                },
                {
                    patterns: ['go to analytics', 'show analytics', 'my analytics', 'show stats'],
                    action: () => window.location.href = 'dashboard-analytics.html',
                    response: 'Opening your analytics'
                },
                {
                    patterns: ['go to wallet', 'show wallet', 'my wallet', 'check balance'],
                    action: () => window.location.href = 'dashboard-wallet.html',
                    response: 'Opening your wallet'
                },
                {
                    patterns: ['go to links', 'show my links', 'my links', 'affiliate links'],
                    action: () => window.location.href = 'dashboard-links.html',
                    response: 'Opening your affiliate links'
                },
                {
                    patterns: ['create link', 'new link', 'make a link'],
                    action: () => {
                        window.location.href = 'dashboard-links.html';
                        setTimeout(() => {
                            const modal = document.getElementById('createLinkModal');
                            if (modal) modal.style.display = 'flex';
                        }, 500);
                    },
                    response: 'Let me help you create a new link'
                },
                {
                    patterns: ['withdraw', 'withdraw money', 'cash out', 'get paid'],
                    action: () => window.location.href = 'dashboard-wallet.html',
                    response: 'Opening withdrawal options'
                },
                {
                    patterns: ['show achievements', 'my achievements', 'badges'],
                    action: () => window.location.href = 'dashboard-achievements.html',
                    response: 'Here are your achievements'
                },
                {
                    patterns: ['help', 'what can you do', 'commands'],
                    action: () => this.showHelp(),
                    response: 'I can help you navigate, check earnings, create links, and more. Just say Hey Novamo followed by your command.'
                },
                {
                    patterns: ['toggle theme', 'dark mode', 'light mode', 'switch theme'],
                    action: () => {
                        if (window.toggleTheme) window.toggleTheme();
                    },
                    response: 'Switching theme'
                },
                {
                    patterns: ['mute', 'mute sounds', 'turn off sounds'],
                    action: () => {
                        if (window.NovamoSounds) window.NovamoSounds.mute();
                    },
                    response: 'Sounds muted'
                },
                {
                    patterns: ['unmute', 'turn on sounds', 'enable sounds'],
                    action: () => {
                        if (window.NovamoSounds) window.NovamoSounds.unmute();
                    },
                    response: 'Sounds enabled'
                },
                {
                    patterns: ['logout', 'sign out', 'log out'],
                    action: () => {
                        if (window.auth) window.auth.logout();
                    },
                    response: 'Logging you out'
                },
                {
                    patterns: ['good morning', 'good afternoon', 'good evening', 'hello', 'hi'],
                    action: () => {},
                    response: () => {
                        const hour = new Date().getHours();
                        const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
                        const user = JSON.parse(localStorage.getItem('novamo_user') || '{}');
                        return `${greeting}${user.firstName ? ', ' + user.firstName : ''}! How can I help you today?`;
                    }
                },
                {
                    patterns: ['thank you', 'thanks'],
                    action: () => {},
                    response: "You're welcome! Let me know if you need anything else."
                }
            ];
        }

        // Create voice indicator UI
        createVoiceIndicator() {
            this.voiceIndicator = document.createElement('div');
            this.voiceIndicator.className = 'voice-indicator';
            this.voiceIndicator.innerHTML = `
                <div class="voice-indicator-content">
                    <div class="voice-waves">
                        <span></span><span></span><span></span><span></span><span></span>
                    </div>
                    <span class="voice-status">Listening...</span>
                </div>
            `;
            document.body.appendChild(this.voiceIndicator);
        }

        // Start listening
        start() {
            if (!this.recognition) {
                if (!this.init()) return;
            }

            try {
                this.recognition.start();
                this.isListening = true;
                console.log('🎤 Voice recognition started');
            } catch (e) {
                console.log('Recognition already started');
            }
        }

        // Stop listening
        stop() {
            if (this.recognition) {
                this.recognition.stop();
                this.isListening = false;
                this.hideIndicator();
            }
        }

        // Handle speech recognition results
        handleResult(event) {
            let finalTranscript = '';
            let interimTranscript = '';

            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0].transcript.toLowerCase().trim();
                
                if (event.results[i].isFinal) {
                    finalTranscript += transcript;
                } else {
                    interimTranscript += transcript;
                }
            }

            const transcript = finalTranscript || interimTranscript;
            
            // Check for wake word
            if (!this.isAwake && transcript.includes(this.wakeWord)) {
                this.wake();
                // Extract command after wake word
                const commandStart = transcript.indexOf(this.wakeWord) + this.wakeWord.length;
                const command = transcript.substring(commandStart).trim();
                if (command) {
                    this.processCommand(command);
                }
            } else if (this.isAwake && finalTranscript) {
                this.processCommand(finalTranscript);
            }
        }

        // Wake up the assistant
        wake() {
            this.isAwake = true;
            this.showIndicator();
            
            if (window.NovamoSounds) {
                window.NovamoSounds.notification();
            }

            // Auto-sleep after 10 seconds of no commands
            clearTimeout(this.wakeTimeout);
            this.wakeTimeout = setTimeout(() => this.sleep(), 10000);
        }

        // Put assistant to sleep
        sleep() {
            this.isAwake = false;
            this.hideIndicator();
        }

        // Process voice command
        processCommand(transcript) {
            console.log('Processing command:', transcript);
            
            // Reset wake timeout
            clearTimeout(this.wakeTimeout);
            this.wakeTimeout = setTimeout(() => this.sleep(), 10000);

            // Find matching command
            for (const cmd of this.commands) {
                for (const pattern of cmd.patterns) {
                    if (transcript.includes(pattern)) {
                        // Execute action
                        cmd.action();
                        
                        // Speak response
                        const response = typeof cmd.response === 'function' ? cmd.response() : cmd.response;
                        this.speak(response);
                        
                        // Haptic feedback
                        if (window.Haptics) window.Haptics.medium();
                        
                        return;
                    }
                }
            }

            // No command matched
            this.speak("I didn't understand that. Try saying 'help' for available commands.");
        }

        // Text to speech
        speak(text) {
            if (!this.synthesis) return;

            // Cancel any ongoing speech
            this.synthesis.cancel();

            const utterance = new SpeechSynthesisUtterance(text);
            utterance.rate = 1;
            utterance.pitch = 1;
            utterance.volume = 0.8;

            // Try to use a female voice
            const voices = this.synthesis.getVoices();
            const femaleVoice = voices.find(v => 
                v.name.includes('Female') || 
                v.name.includes('Samantha') || 
                v.name.includes('Victoria') ||
                v.name.includes('Google UK English Female')
            );
            if (femaleVoice) utterance.voice = femaleVoice;

            this.synthesis.speak(utterance);
        }

        // Show earnings (example action)
        showEarnings() {
            const earningsEl = document.querySelector('.stat-card-value');
            if (earningsEl) {
                if (window.Interactions) {
                    window.Interactions.pulseGlow(earningsEl.closest('.stat-card'));
                }
                if (window.Particles) {
                    window.Particles.sparkle(earningsEl);
                }
            }
        }

        // Show help
        showHelp() {
            if (window.showToast) {
                window.showToast('Voice Commands: "Show earnings", "Go to dashboard", "Create link", "Withdraw", and more!', 'info', 6000);
            }
        }

        // Show voice indicator
        showIndicator() {
            if (this.voiceIndicator) {
                this.voiceIndicator.classList.add('active');
            }
        }

        // Hide voice indicator
        hideIndicator() {
            if (this.voiceIndicator) {
                this.voiceIndicator.classList.remove('active');
            }
        }

        // Handle errors
        handleError(event) {
            console.log('Speech recognition error:', event.error);
            if (event.error === 'not-allowed') {
                if (window.showToast) {
                    window.showToast('Microphone access denied. Enable it in browser settings.', 'error');
                }
            }
        }

        // Handle recognition end
        handleEnd() {
            // Restart if still supposed to be listening
            if (this.isListening) {
                try {
                    this.recognition.start();
                } catch (e) {
                    // Already started
                }
            }
        }
    }

    // Initialize
    const voiceAssistant = new VoiceAssistant();
    
    // Auto-start on dashboard pages
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            if (window.location.pathname.includes('dashboard')) {
                // Delay start to ensure user interaction has happened
                setTimeout(() => voiceAssistant.start(), 2000);
            }
        });
    } else {
        if (window.location.pathname.includes('dashboard')) {
            setTimeout(() => voiceAssistant.start(), 2000);
        }
    }

    // Export
    window.VoiceAssistant = voiceAssistant;

    console.log('🎤 Novamo Voice Commands loaded - Say "Hey Novamo" to activate');

})();
