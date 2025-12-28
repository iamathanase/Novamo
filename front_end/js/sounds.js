/**
 * Novamo Signature Sound System
 * Unique, recognizable audio branding that makes Novamo instantly identifiable
 * Uses Web Audio API to generate sounds programmatically (no external files needed)
 */

(function() {
    'use strict';

    // Audio Context
    let audioContext = null;
    let isMuted = false;

    // Initialize Audio Context (must be triggered by user interaction)
    function initAudio() {
        if (!audioContext) {
            audioContext = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioContext.state === 'suspended') {
            audioContext.resume();
        }
        return audioContext;
    }

    // =====================================================
    // NOVAMO SIGNATURE SOUNDS
    // Each sound is carefully crafted to be unique and memorable
    // =====================================================

    const NovamoSounds = {
        
        /**
         * NOVAMO CHIME - The signature notification sound
         * A distinctive 3-note ascending chime with harmonics
         * Think: Intel bong meets Slack notification, but uniquely Novamo
         * Notes: G5 -> B5 -> D6 (G major chord arpeggio) with shimmer
         */
        notification: function() {
            const ctx = initAudio();
            if (!ctx || isMuted) return;

            const now = ctx.currentTime;
            const masterGain = ctx.createGain();
            masterGain.connect(ctx.destination);
            masterGain.gain.setValueAtTime(0.3, now);

            // Frequencies for G major arpeggio with octave shimmer
            const notes = [
                { freq: 784, time: 0, duration: 0.15 },      // G5
                { freq: 988, time: 0.1, duration: 0.15 },    // B5
                { freq: 1175, time: 0.2, duration: 0.3 },    // D6 (longer, main note)
            ];

            notes.forEach(note => {
                // Main tone
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                
                osc.type = 'sine';
                osc.frequency.setValueAtTime(note.freq, now + note.time);
                
                gain.gain.setValueAtTime(0, now + note.time);
                gain.gain.linearRampToValueAtTime(0.4, now + note.time + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.01, now + note.time + note.duration);
                
                osc.connect(gain);
                gain.connect(masterGain);
                
                osc.start(now + note.time);
                osc.stop(now + note.time + note.duration + 0.1);

                // Harmonic shimmer (octave above, quieter)
                const shimmer = ctx.createOscillator();
                const shimmerGain = ctx.createGain();
                
                shimmer.type = 'sine';
                shimmer.frequency.setValueAtTime(note.freq * 2, now + note.time);
                
                shimmerGain.gain.setValueAtTime(0, now + note.time);
                shimmerGain.gain.linearRampToValueAtTime(0.1, now + note.time + 0.02);
                shimmerGain.gain.exponentialRampToValueAtTime(0.01, now + note.time + note.duration * 0.7);
                
                shimmer.connect(shimmerGain);
                shimmerGain.connect(masterGain);
                
                shimmer.start(now + note.time);
                shimmer.stop(now + note.time + note.duration + 0.1);
            });

            // Add subtle reverb tail with delay
            this._addReverbTail(ctx, masterGain, now + 0.3, 0.05);
        },

        /**
         * SUCCESS SOUND - Money/Commission earned
         * Celebratory ascending sparkle with "cha-ching" feel
         * A triumphant sound that makes earning feel rewarding
         */
        success: function() {
            const ctx = initAudio();
            if (!ctx || isMuted) return;

            const now = ctx.currentTime;
            const masterGain = ctx.createGain();
            masterGain.connect(ctx.destination);
            masterGain.gain.setValueAtTime(0.25, now);

            // Sparkle arpeggio (C major 7th going up)
            const sparkleNotes = [523, 659, 784, 988, 1047, 1319];
            
            sparkleNotes.forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now);
                
                const startTime = now + (i * 0.05);
                gain.gain.setValueAtTime(0, startTime);
                gain.gain.linearRampToValueAtTime(0.3 - (i * 0.04), startTime + 0.01);
                gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.2);
                
                osc.connect(gain);
                gain.connect(masterGain);
                
                osc.start(startTime);
                osc.stop(startTime + 0.3);
            });

            // Final "ding" with harmonics
            setTimeout(() => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(1568, ctx.currentTime); // G6
                
                gain.gain.setValueAtTime(0.3, ctx.currentTime);
                gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
                
                osc.connect(gain);
                gain.connect(masterGain);
                
                osc.start();
                osc.stop(ctx.currentTime + 0.5);
            }, 250);
        },

        /**
         * ERROR SOUND - Something went wrong
         * Two descending notes with slight dissonance
         * Noticeable but not harsh or annoying
         */
        error: function() {
            const ctx = initAudio();
            if (!ctx || isMuted) return;

            const now = ctx.currentTime;
            const masterGain = ctx.createGain();
            masterGain.connect(ctx.destination);
            masterGain.gain.setValueAtTime(0.2, now);

            // Two descending notes
            [440, 349].forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, now + (i * 0.15));
                
                gain.gain.setValueAtTime(0, now + (i * 0.15));
                gain.gain.linearRampToValueAtTime(0.3, now + (i * 0.15) + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.01, now + (i * 0.15) + 0.2);
                
                osc.connect(gain);
                gain.connect(masterGain);
                
                osc.start(now + (i * 0.15));
                osc.stop(now + (i * 0.15) + 0.3);
            });
        },

        /**
         * LEVEL UP SOUND - Achievement unlocked / Level gained
         * Epic fanfare with multiple harmonics
         * Makes the user feel accomplished
         */
        levelUp: function() {
            const ctx = initAudio();
            if (!ctx || isMuted) return;

            const now = ctx.currentTime;
            const masterGain = ctx.createGain();
            masterGain.connect(ctx.destination);
            masterGain.gain.setValueAtTime(0.25, now);

            // Fanfare notes (triumphant progression)
            const fanfare = [
                { freq: 523, time: 0, dur: 0.15 },     // C5
                { freq: 659, time: 0.12, dur: 0.15 },  // E5
                { freq: 784, time: 0.24, dur: 0.15 },  // G5
                { freq: 1047, time: 0.36, dur: 0.4 },  // C6 (hold)
            ];

            fanfare.forEach(note => {
                // Main note
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                
                osc.type = 'square';
                osc.frequency.setValueAtTime(note.freq, now + note.time);
                
                // Filter for warmth
                const filter = ctx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(2000, now);
                
                gain.gain.setValueAtTime(0, now + note.time);
                gain.gain.linearRampToValueAtTime(0.2, now + note.time + 0.02);
                gain.gain.setValueAtTime(0.2, now + note.time + note.dur - 0.05);
                gain.gain.exponentialRampToValueAtTime(0.01, now + note.time + note.dur);
                
                osc.connect(filter);
                filter.connect(gain);
                gain.connect(masterGain);
                
                osc.start(now + note.time);
                osc.stop(now + note.time + note.dur + 0.1);

                // Octave harmony
                const harmony = ctx.createOscillator();
                const harmonyGain = ctx.createGain();
                
                harmony.type = 'sine';
                harmony.frequency.setValueAtTime(note.freq * 2, now + note.time);
                
                harmonyGain.gain.setValueAtTime(0, now + note.time);
                harmonyGain.gain.linearRampToValueAtTime(0.1, now + note.time + 0.02);
                harmonyGain.gain.exponentialRampToValueAtTime(0.01, now + note.time + note.dur * 0.8);
                
                harmony.connect(harmonyGain);
                harmonyGain.connect(masterGain);
                
                harmony.start(now + note.time);
                harmony.stop(now + note.time + note.dur + 0.1);
            });

            // Sparkle overlay
            for (let i = 0; i < 8; i++) {
                const sparkle = ctx.createOscillator();
                const sparkleGain = ctx.createGain();
                
                sparkle.type = 'sine';
                sparkle.frequency.setValueAtTime(2000 + Math.random() * 2000, now + 0.3 + (i * 0.03));
                
                sparkleGain.gain.setValueAtTime(0.05, now + 0.3 + (i * 0.03));
                sparkleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.5 + (i * 0.03));
                
                sparkle.connect(sparkleGain);
                sparkleGain.connect(masterGain);
                
                sparkle.start(now + 0.3 + (i * 0.03));
                sparkle.stop(now + 0.6 + (i * 0.03));
            }
        },

        /**
         * CLICK SOUND - Button/UI interaction
         * Subtle, satisfying click
         */
        click: function() {
            const ctx = initAudio();
            if (!ctx || isMuted) return;

            const now = ctx.currentTime;
            
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(1800, now);
            osc.frequency.exponentialRampToValueAtTime(1200, now + 0.03);
            
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.start(now);
            osc.stop(now + 0.06);
        },

        /**
         * MESSAGE RECEIVED - Chat/notification
         * Soft, pleasant double-tap
         */
        message: function() {
            const ctx = initAudio();
            if (!ctx || isMuted) return;

            const now = ctx.currentTime;
            const masterGain = ctx.createGain();
            masterGain.connect(ctx.destination);
            masterGain.gain.setValueAtTime(0.15, now);

            [0, 0.08].forEach((delay, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                
                osc.type = 'sine';
                osc.frequency.setValueAtTime(i === 0 ? 880 : 1100, now + delay);
                
                gain.gain.setValueAtTime(0, now + delay);
                gain.gain.linearRampToValueAtTime(0.3, now + delay + 0.01);
                gain.gain.exponentialRampToValueAtTime(0.01, now + delay + 0.1);
                
                osc.connect(gain);
                gain.connect(masterGain);
                
                osc.start(now + delay);
                osc.stop(now + delay + 0.15);
            });
        },

        /**
         * COIN/MONEY SOUND - Small earning
         * Classic coin drop with Novamo twist
         */
        coin: function() {
            const ctx = initAudio();
            if (!ctx || isMuted) return;

            const now = ctx.currentTime;
            const masterGain = ctx.createGain();
            masterGain.connect(ctx.destination);
            masterGain.gain.setValueAtTime(0.2, now);

            // High metallic ping
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(2637, now); // E7
            osc.frequency.exponentialRampToValueAtTime(1319, now + 0.1);
            
            gain.gain.setValueAtTime(0.4, now);
            gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
            
            osc.connect(gain);
            gain.connect(masterGain);
            
            osc.start(now);
            osc.stop(now + 0.4);

            // Harmonic overtone
            const overtone = ctx.createOscillator();
            const overtoneGain = ctx.createGain();
            
            overtone.type = 'sine';
            overtone.frequency.setValueAtTime(5274, now);
            overtone.frequency.exponentialRampToValueAtTime(2637, now + 0.05);
            
            overtoneGain.gain.setValueAtTime(0.15, now);
            overtoneGain.gain.exponentialRampToValueAtTime(0.01, now + 0.15);
            
            overtone.connect(overtoneGain);
            overtoneGain.connect(masterGain);
            
            overtone.start(now);
            overtone.stop(now + 0.2);
        },

        /**
         * WHOOSH - Page transition / Slide
         */
        whoosh: function() {
            const ctx = initAudio();
            if (!ctx || isMuted) return;

            const now = ctx.currentTime;
            
            // White noise burst
            const bufferSize = ctx.sampleRate * 0.15;
            const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
            const data = buffer.getChannelData(0);
            
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
            }
            
            const noise = ctx.createBufferSource();
            noise.buffer = buffer;
            
            const filter = ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(1000, now);
            filter.frequency.exponentialRampToValueAtTime(4000, now + 0.1);
            filter.Q.setValueAtTime(1, now);
            
            const gain = ctx.createGain();
            gain.gain.setValueAtTime(0.1, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            
            noise.connect(filter);
            filter.connect(gain);
            gain.connect(ctx.destination);
            
            noise.start(now);
        },

        /**
         * POP - Tooltip/Popover appear
         */
        pop: function() {
            const ctx = initAudio();
            if (!ctx || isMuted) return;

            const now = ctx.currentTime;
            
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(400, now);
            osc.frequency.exponentialRampToValueAtTime(800, now + 0.05);
            
            gain.gain.setValueAtTime(0.15, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
            
            osc.connect(gain);
            gain.connect(ctx.destination);
            
            osc.start(now);
            osc.stop(now + 0.1);
        },

        /**
         * STREAK - Daily streak milestone
         * Exciting, energetic sound
         */
        streak: function() {
            const ctx = initAudio();
            if (!ctx || isMuted) return;

            const now = ctx.currentTime;
            const masterGain = ctx.createGain();
            masterGain.connect(ctx.destination);
            masterGain.gain.setValueAtTime(0.2, now);

            // Rapid ascending notes
            const notes = [523, 659, 784, 880, 988, 1047, 1175, 1319];
            
            notes.forEach((freq, i) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                
                osc.type = 'square';
                osc.frequency.setValueAtTime(freq, now + (i * 0.04));
                
                const filter = ctx.createBiquadFilter();
                filter.type = 'lowpass';
                filter.frequency.setValueAtTime(3000, now);
                
                gain.gain.setValueAtTime(0.2, now + (i * 0.04));
                gain.gain.exponentialRampToValueAtTime(0.01, now + (i * 0.04) + 0.1);
                
                osc.connect(filter);
                filter.connect(gain);
                gain.connect(masterGain);
                
                osc.start(now + (i * 0.04));
                osc.stop(now + (i * 0.04) + 0.15);
            });
        },

        // Helper: Add reverb tail
        _addReverbTail: function(ctx, destination, startTime, volume) {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            
            osc.type = 'sine';
            osc.frequency.setValueAtTime(1175, startTime);
            
            gain.gain.setValueAtTime(volume, startTime);
            gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.3);
            
            osc.connect(gain);
            gain.connect(destination);
            
            osc.start(startTime);
            osc.stop(startTime + 0.4);
        },

        // Mute/Unmute
        mute: function() {
            isMuted = true;
            localStorage.setItem('novamo_sound_muted', 'true');
        },

        unmute: function() {
            isMuted = false;
            localStorage.setItem('novamo_sound_muted', 'false');
        },

        toggleMute: function() {
            isMuted ? this.unmute() : this.mute();
            return !isMuted;
        },

        isMuted: function() {
            return isMuted;
        },

        // Initialize from saved preference
        init: function() {
            isMuted = localStorage.getItem('novamo_sound_muted') === 'true';
            
            // Initialize audio context on first user interaction
            const initOnInteraction = () => {
                initAudio();
                document.removeEventListener('click', initOnInteraction);
                document.removeEventListener('keydown', initOnInteraction);
            };
            
            document.addEventListener('click', initOnInteraction);
            document.addEventListener('keydown', initOnInteraction);
        }
    };

    // Initialize
    NovamoSounds.init();

    // Export globally
    window.NovamoSounds = NovamoSounds;

    // Convenience aliases
    window.playSound = function(type) {
        if (NovamoSounds[type]) {
            NovamoSounds[type]();
        }
    };

    console.log('🔊 Novamo Sound System initialized');

})();
