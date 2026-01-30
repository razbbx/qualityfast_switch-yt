const DEFAULT_HOTKEYS = {
    'Digit1': 'tiny',
    'Digit2': 'small',
    'Digit3': 'medium',
    'Digit4': 'large',
    'Digit5': 'hd720',
    'Digit6': 'hd1080',
    'Digit7': 'hd1440',
    'Digit8': 'hd2160',
    'Digit0': 'auto'
};

const LABEL_MAP = {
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

// Reverse map for generating UI
const QUALITY_ORDER = ['tiny', 'small', 'medium', 'large', 'hd720', 'hd1080', 'hd1440', 'hd2160', 'auto'];

const container = document.getElementById('settings-container');
const status = document.getElementById('status');

// Helper to get key code from user input
// We store: { 'Code': 'quality' } in storage?
// Wait, content script iterates: `if (e.code === storedCode && e.altKey)`? 
// Actually content script has: `hotkeyMap[e.code]`. So map is: `Key -> Quality`.
// But user might want same key for diff modifier? Prompt says "Alt + 1".
// My content script HARDCODES `if (!e.altKey) return;`. 
// So options page should just configure the KEY (e.g., Digit1, KeyQ, Numpad1).

function createRow(quality, savedKey) {
    const div = document.createElement('div');
    div.className = 'setting-row';

    const label = document.createElement('div');
    label.className = 'setting-label';
    label.textContent = LABEL_MAP[quality];

    const input = document.createElement('input');
    input.className = 'key-input';
    input.type = 'text';
    input.value = getKeyDisplay(savedKey);
    input.dataset.quality = quality;
    input.dataset.code = savedKey; // Store the actual code

    input.addEventListener('keydown', (e) => {
        e.preventDefault();

        // Ignore modifier keys only presses
        if (['Alt', 'Control', 'Shift', 'Meta'].includes(e.key)) return;

        // We only support keys that work with Alt in our current implementation
        // Store e.code
        input.value = e.code.replace('Digit', '').replace('Key', '').replace('Numpad', 'Num ');
        input.dataset.code = e.code;
    });

    div.appendChild(label);
    div.appendChild(input);
    return div;
}

function getKeyDisplay(code) {
    if (!code) return '';
    return code.replace('Digit', '').replace('Key', '').replace('Numpad', 'Num ');
}

// Restore
function restore_options() {
    chrome.storage.sync.get(['hotkeyConfig'], (items) => {
        const config = items.hotkeyConfig || DEFAULT_HOTKEYS;
        // The config is { Code: Quality }.
        // We need to iterate Qualities and find their Key.

        container.innerHTML = ''; // Clear

        QUALITY_ORDER.forEach(q => {
            // Find key for this quality
            const key = Object.keys(config).find(k => config[k] === q);
            container.appendChild(createRow(q, key || ''));
        });
    });
}

// Save
function save_options() {
    const inputs = container.querySelectorAll('input');
    const newConfig = {};

    // Validate: No duplicates
    const codesSeen = new Set();
    let error = false;

    inputs.forEach(input => {
        const code = input.dataset.code;
        const qual = input.dataset.quality;

        if (code) {
            if (code === 'undefined' || code === '') return; // Skip empty

            if (codesSeen.has(code)) {
                showStatus(`Duplicate key detected: ${getKeyDisplay(code)}`, false);
                error = true;
                return;
            }
            codesSeen.add(code);
            newConfig[code] = qual;
        }
    });

    if (error) return;

    chrome.storage.sync.set({ hotkeyConfig: newConfig }, () => {
        showStatus('Settings saved.', true);

        // Reload extension logic? 
        // Content script listens for usage.onChanged, so it updates automatically.
    });
}

function showStatus(msg, success) {
    status.textContent = msg;
    status.style.display = 'block';
    status.className = success ? 'success' : '';
    setTimeout(() => {
        status.style.display = 'none';
        status.className = '';
    }, 3000);
}

document.getElementById('save').addEventListener('click', save_options);
document.getElementById('reset').addEventListener('click', () => {
    if (confirm('Reset all hotkeys to default (Alt + 1..8)?')) {
        chrome.storage.sync.set({ hotkeyConfig: DEFAULT_HOTKEYS }, () => {
            restore_options();
            showStatus('Reset to defaults.', true);
        });
    }
});

document.addEventListener('DOMContentLoaded', restore_options);
