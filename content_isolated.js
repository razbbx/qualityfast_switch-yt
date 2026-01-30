/**
 * Content Script (Isolated World)
 * Handles:
 * 1. Keyboard listeners
 * 2. Settings retrieval (chrome.storage)
 * 3. Sending commands to Main World
 */

(async function () {
    'use strict';

    const DEFAULT_HOTKEYS = {
        'Digit1': 'tiny',    // 144p
        'Digit2': 'small',   // 240p
        'Digit3': 'medium',  // 360p
        'Digit4': 'large',   // 480p
        'Digit5': 'hd720',   // 720p
        'Digit6': 'hd1080',  // 1080p
        'Digit7': 'hd1440',  // 1440p
        'Digit8': 'hd2160',  // 4k
        'Digit0': 'auto'     // Auto
    };

    let hotkeyMap = { ...DEFAULT_HOTKEYS };

    // Debug Logger
    const DEBUG = true;
    function log(...args) {
        if (DEBUG) console.log('[YTQH-Iso]', ...args);
    }

    // Load settings from storage
    async function loadSettings() {
        try {
            const result = await chrome.storage.sync.get(['hotkeyConfig']);
            if (result.hotkeyConfig) {
                hotkeyMap = result.hotkeyConfig;
                log('Loaded custom hotkeys', hotkeyMap);
            } else {
                log('Using default hotkeys');
            }
        } catch (e) {
            log('Error loading settings:', e);
        }
    }

    // Listen for storage changes
    chrome.storage.onChanged.addListener((changes, area) => {
        if (area === 'sync' && changes.hotkeyConfig) {
            hotkeyMap = changes.hotkeyConfig.newValue || DEFAULT_HOTKEYS;
            log('Hotkeys updated', hotkeyMap);
        }
    });

    // Handle Keydown
    function handleKeydown(e) {
        // Ignored if focused on input/textarea
        if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName) || document.activeElement.isContentEditable) {
            return;
        }

        // Feature: Ctrl + Shift + G -> Toggle 144p <-> 1080p
        if (e.code === 'KeyG' && e.ctrlKey && e.shiftKey) {
            log('Toggle request: 144p <-> 1080p');
            e.preventDefault();
            e.stopPropagation();
            window.postMessage({
                id: 'yt-quality-hotkey-toggle',
                q1: 'tiny',   // 144p
                q2: 'hd1080'  // 1080p
            }, '*');
            return;
        }

        // Standard Hotkeys (Default: Alt + Number)
        const qualityLevel = hotkeyMap[e.code];

        if (qualityLevel && e.altKey) {
            e.preventDefault();
            e.stopPropagation(); // stop other listeners (like other youtube shortcuts)

            log('Requesting quality:', qualityLevel);

            // Send message to Main World
            window.postMessage({
                id: 'yt-quality-hotkey-set',
                quality: qualityLevel
            }, '*');
        }
    }

    // Initialize
    await loadSettings();
    document.addEventListener('keydown', handleKeydown, true); // Capture phase to prevent other handlers
    log('Initialized');

})();
