/**
 * Content Script (Main World)
 * Handles:
 * 1. Listening for commands from Isolated World
 * 2. Interacting with YouTube Player API directly
 * 3. SPA Navigation handling (finding the new player)
 */

(function () {
    'use strict';

    const DEBUG = true;
    function log(...args) {
        if (DEBUG) console.log('[YTQH-Main]', ...args);
    }

    // Quality mapping for logging/debugging
    const QUALITY_LABELS = {
        'tiny': '144p',
        'small': '240p',
        'medium': '360p',
        'large': '480p',
        'hd720': '720p',
        'hd1080': '1080p',
        'hd1440': '1440p',
        'hd2160': '4K',
        'auto': 'Auto'
    };

    /**
     * Finds the YouTube player element
     * @returns {HTMLElement|null}
     */
    function getPlayer() {
        // Prompt suggestion: document.querySelector('video').closest('.html5-video-player')
        // But more reliably, the ID 'movie_player' is usually the API container on desktop
        const player = document.getElementById('movie_player');

        // precise validation it has the methods we need
        if (player && typeof player.setPlaybackQualityRange === 'function') {
            return player;
        }

        // Fallback search
        const video = document.querySelector('video');
        if (video) {
            const parent = video.closest('.html5-video-player');
            if (parent && typeof parent.setPlaybackQualityRange === 'function') {
                return parent;
            }
        }

        return null;
    }

    /**
     * Sets the quality
     * @param {string} qualityLevel 
     */
    function setQuality(qualityLevel) {
        const player = getPlayer();

        if (!player) {
            log('Player not found or not ready.');
            return;
        }

        // Live stream check: often specific qualities aren't manual, just Auto. 
        // But the API generally handles this (returns error or does nothing).
        // Prompt says: "Do nothing silently if unavailable — no errors."

        try {
            if (qualityLevel === 'auto') {
                // For auto, we usually set the range to default or use setPlaybackQuality('auto') if supported
                if (typeof player.setPlaybackQuality === 'function') {
                    player.setPlaybackQuality('auto');
                }
                // Alternatively, clear valid range constraint?
                // setPlaybackQualityRange('auto') isn't standard, usually it takes (start, end).
                // But setPlaybackQuality('auto') is the old API.
                log('Set to Auto');
                return;
            }

            // Check availability
            const availableLevels = player.getAvailableQualityLevels();
            // e.g. ['hd1080', 'hd720', 'large', 'medium', 'small', 'tiny', 'auto']

            if (!availableLevels.includes(qualityLevel)) {
                log(`Quality ${qualityLevel} not available. Available:`, availableLevels);

                // Fallback strategy: Match nearest available quality?
                // Prompt: "Match nearest available quality -> Then set it"
                const fallback = findNearestQuality(qualityLevel, availableLevels);
                if (fallback) {
                    log(`Falling back to ${fallback}`);
                    qualityLevel = fallback;
                } else {
                    return; // No suitable quality found
                }
            }

            // Main API call
            // setPlaybackQuality is deprecated but still works often. 
            // setPlaybackQualityRange(start, end) is newer for adaptive streaming.

            // Strategy: Try setPlaybackQualityRange(obj) or (str, str)
            if (typeof player.setPlaybackQualityRange === 'function') {
                player.setPlaybackQualityRange(qualityLevel, qualityLevel);
            }

            // Double tap with setPlaybackQuality to be sure
            if (typeof player.setPlaybackQuality === 'function') {
                player.setPlaybackQuality(qualityLevel);
            }

            log(`Applied quality: ${QUALITY_LABELS[qualityLevel] || qualityLevel}`);

        } catch (e) {
            log('Error setting quality', e); // "Do nothing silently", but we log for debug per constraints
        }
    }

    // Helper to find nearest quality
    // This assumes specific ordering. 
    function findNearestQuality(target, available) {
        // Map qualities to numeric value for comparison
        const values = {
            'hd2160': 2160,
            'hd1440': 1440,
            'hd1080': 1080,
            'hd720': 720,
            'large': 480,
            'medium': 360,
            'small': 240,
            'tiny': 144
        };

        const targetVal = values[target];
        if (!targetVal) return available[0]; // should not happen if target is valid label

        // Filter available to only those in our map (ignore 'auto' for direct comparison)
        const numericAvailable = available
            .filter(q => values[q])
            .map(q => ({ label: q, val: values[q] }));

        if (numericAvailable.length === 0) return null;

        // Find closest
        // Sort by distance to targetVal
        numericAvailable.sort((a, b) => Math.abs(a.val - targetVal) - Math.abs(b.val - targetVal));

        return numericAvailable[0].label;
    }

    // Listen for messages from Isolated World
    window.addEventListener('message', function (event) {
        // Handle Set Quality
        if (event.data && event.data.id === 'yt-quality-hotkey-set') {
            setQuality(event.data.quality);
        }

        // Handle Toggle Quality
        if (event.data && event.data.id === 'yt-quality-hotkey-toggle') {
            const player = getPlayer();
            if (!player) return;

            let current = 'unknown';
            if (typeof player.getPlaybackQuality === 'function') {
                current = player.getPlaybackQuality();
            }
            log('Toggle request. Current:', current);

            // Toggle logic: If current is HIGH (q2), go LOW (q1). Else go HIGH (q2).
            const target = (current === event.data.q2) ? event.data.q1 : event.data.q2;
            log(`Toggling from ${current} to ${target}`);
            setQuality(target);
        }
    });

    log('Youtube Quality Hotkeys (Main World) Ready');

})();
