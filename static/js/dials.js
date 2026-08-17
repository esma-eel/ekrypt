/**
 * ekrypt :: List Selectors Controller & UI Interactivity
 * Renders futuristic cyber lists for Mode and Algorithm selection with live real-time conversions.
 */

const EkryptDials = (function() {

    const CATEGORIES = [
        { id: 'hashes', name: 'HASHES', tag: 'CRYPTO_HASH', icon: 'lock', title: 'HASH FUNCTIONS' },
        { id: 'ciphers', name: 'CIPHERS', tag: 'STREAM/BLOCK', icon: 'enhanced_encryption', title: 'CLASSIC CIPHERS' },
        { id: 'encoders', name: 'ENCODERS', tag: 'CONVERSION', icon: 'code', title: 'ENCODERS & CONV' }
    ];

    const ALGORITHMS_BY_CATEGORY = {
        hashes: [
            { id: 'MD5', name: 'MD5', security: 'Broken / Legacy', block: '128-bit', desc: 'Message Digest algorithm producing a 128-bit hash value.' },
            { id: 'SHA-1', name: 'SHA-1', security: 'Deprecated', block: '160-bit', desc: 'Secure Hash Algorithm 1, producing a 160-bit hash value.' },
            { id: 'SHA-224', name: 'SHA-224', security: 'Secure', block: '224-bit', desc: 'Truncated version of SHA-256 for 224-bit security level.' },
            { id: 'SHA-256', name: 'SHA-256', security: 'High (Standard)', block: '256-bit', desc: 'Industry-standard SHA-2 algorithm used across Bitcoin and SSL.' },
            { id: 'SHA-384', name: 'SHA-384', security: 'High', block: '384-bit', desc: 'SHA-2 family member operating on 64-bit words.' },
            { id: 'SHA-512', name: 'SHA-512', security: 'Very High', block: '512-bit', desc: 'High security 512-bit digest with excellent 64-bit CPU performance.' },
            { id: 'SHA3-256', name: 'SHA3-256', security: 'Next-Gen', block: '256-bit', desc: 'Keccak permutation-based sponge construction cryptographic hash.' },
            { id: 'SHA3-512', name: 'SHA3-512', security: 'Next-Gen High', block: '512-bit', desc: 'Maximum security sponge-based digest.' },
            { id: 'BLAKE2S', name: 'BLAKE2s', security: 'Very High (Fast)', block: '256-bit', desc: 'High-speed cryptographic hash faster than MD5 on 8/32-bit platforms.' },
            { id: 'BLAKE2B', name: 'BLAKE2b', security: 'Very High (Fast)', block: '512-bit', desc: 'Optimized for 64-bit platforms, faster than SHA-3.' }
        ],
        ciphers: [
            { id: 'CAESAR', name: 'Caesar', security: 'Historical', block: 'Stream', desc: 'Substitution cipher shifting characters by a fixed numeric key.', hasShift: true },
            { id: 'ROT13', name: 'ROT13', security: 'Obfuscation', block: 'Stream', desc: 'Special case of Caesar cipher with fixed 13-character rotation.' },
            { id: 'VIGENERE', name: 'Vigenère', security: 'Polyalphabetic', block: 'Poly', desc: 'Polyalphabetic substitution cipher using an encryption passphrase.', hasKey: true },
            { id: 'ATBASH', name: 'Atbash', security: 'Historical', block: 'Mono', desc: 'Hebrew monoalphabetic cipher mapping A->Z, B->Y, etc.' },
            { id: 'XOR', name: 'XOR Cipher', security: 'Stream Key', block: 'Bitwise', desc: 'Bitwise exclusive-OR encryption with symmetrical key application.', hasKey: true },
            { id: 'REVERSE', name: 'Reverse', security: 'Visual Only', block: 'Stream', desc: 'Reverses character sequence.' }
        ],
        encoders: [
            { id: 'BASE64', name: 'Base64', security: 'Encoding', block: '6-bit', desc: 'Binary-to-text encoding scheme representing binary data in ASCII.' },
            { id: 'HEX', name: 'Hexadecimal', security: 'Encoding', block: '4-bit', desc: 'Base-16 representation of binary strings using characters 0-9 and A-F.' },
            { id: 'BINARY', name: 'Binary (8-bit)', security: 'Encoding', block: '1-bit', desc: '8-bit binary representation of bytes.' },
            { id: 'URL', name: 'URL Percent', security: 'Web Encoding', block: 'Variable', desc: 'Standard URL percent-encoding for URI transmission.' },
            { id: 'MORSE', name: 'Morse Code', security: 'Telegraphic', block: 'Pulse', desc: 'Dots and dashes representation of alphanumeric text.' }
        ]
    };

    let state = {
        category: 'hashes',
        algorithm: 'SHA-256',
        input: '',
        output: '',
        isRealtime: true,
        isDecrypt: false,
        shift: 3,
        key: 'EKRYPT'
    };

    let onStateChangeCallbacks = [];

    function subscribe(fn) {
        onStateChangeCallbacks.push(fn);
    }

    function emitChange() {
        onStateChangeCallbacks.forEach(fn => fn(state));
        updateListsUI();
        triggerLiveProcessing();
    }

    function getState() {
        return state;
    }

    function setCategory(catId) {
        if (state.category === catId) return;
        state.category = catId;
        const algos = ALGORITHMS_BY_CATEGORY[catId] || [];
        state.algorithm = algos.length > 0 ? algos[0].id : '';
        emitChange();
    }

    function setAlgorithm(algoId) {
        if (state.algorithm === algoId) return;
        state.algorithm = algoId;
        emitChange();
    }

    function setInput(text) {
        state.input = text;
        if (state.isRealtime) {
            triggerLiveProcessing();
        }
    }

    function setParams(params) {
        Object.assign(state, params);
        if (state.isRealtime) {
            triggerLiveProcessing();
        }
    }

    function toggleDecrypt(val) {
        state.isDecrypt = typeof val === 'boolean' ? val : !state.isDecrypt;
        emitChange();
    }

    async function triggerLiveProcessing() {
        const outElem = document.getElementById('terminal-output-text');
        const scanBar = document.getElementById('terminal-scan-bar');
        const inputStats = document.getElementById('input-char-count');
        const outputStats = document.getElementById('output-char-count');

        if (inputStats) {
            inputStats.textContent = `${state.input.length} CHARS | ${new Blob([state.input]).size} BYTES`;
        }

        if (scanBar) scanBar.classList.add('active');

        try {
            const result = await EkryptEngine.process({
                category: state.category,
                algorithm: state.algorithm,
                input: state.input,
                params: {
                    shift: state.shift,
                    key: state.key
                },
                isDecrypt: state.isDecrypt
            });

            state.output = result || '';

            if (outElem) {
                if (state.input.length === 0) {
                    outElem.innerHTML = `<span style="color: var(--text-dim);">[AWAITING_INPUT_STREAM...]<br/>&gt;&gt; Select algorithm from list and type on the left terminal.</span>`;
                } else {
                    outElem.textContent = state.output;
                }
            }

            if (outputStats) {
                outputStats.textContent = `${state.output.length} CHARS | ${new Blob([state.output]).size} BYTES`;
            }
        } catch(e) {
            if (outElem) outElem.textContent = `[SYSTEM_ERROR: ${e.message}]`;
        } finally {
            setTimeout(() => {
                if (scanBar) scanBar.classList.remove('active');
            }, 250);
        }
    }

    // --- RENDER & BIND LISTS ---
    function initLists() {
        renderCategoryList();
        renderAlgorithmList();
        renderParamsDrawer();
        renderAlgoInfo();
        triggerLiveProcessing();
    }

    function updateListsUI() {
        renderCategoryList();
        renderAlgorithmList();
        renderParamsDrawer();
        renderAlgoInfo();
    }

    function renderCategoryList() {
        const container = document.getElementById('mode-list-container');
        if (!container) return;

        let html = '';
        CATEGORIES.forEach(cat => {
            const isActive = cat.id === state.category;
            html += `
                <button class="hud-list-item ${isActive ? 'active' : ''}" onclick="EkryptDials.setCategory('${cat.id}')">
                    <div class="hud-list-item-title">
                        <span class="material-symbols-outlined" style="font-size: 16px;">${cat.icon}</span>
                        <span>${cat.name}</span>
                    </div>
                    <span class="hud-list-item-tag">${cat.tag}</span>
                </button>
            `;
        });

        container.innerHTML = html;
    }

    function renderAlgorithmList() {
        const container = document.getElementById('algorithm-list-container');
        if (!container) return;

        const algos = ALGORITHMS_BY_CATEGORY[state.category] || [];
        let html = '';

        algos.forEach(algo => {
            const isActive = algo.id === state.algorithm;
            html += `
                <button class="hud-list-item ${isActive ? 'active' : ''}" onclick="EkryptDials.setAlgorithm('${algo.id}')">
                    <div class="hud-list-item-title">
                        <span>${algo.name}</span>
                    </div>
                    <span class="hud-list-item-tag">${algo.block || ''}</span>
                </button>
            `;
        });

        container.innerHTML = html;
    }

    function renderParamsDrawer() {
        const drawer = document.getElementById('param-config-drawer');
        if (!drawer) return;

        const algos = ALGORITHMS_BY_CATEGORY[state.category] || [];
        const currentAlgo = algos.find(a => a.id === state.algorithm);

        if (!currentAlgo || (!currentAlgo.hasKey && !currentAlgo.hasShift)) {
            drawer.classList.remove('active');
            return;
        }

        drawer.classList.add('active');
        let html = '';

        if (currentAlgo.hasShift) {
            html += `
                <div class="param-input-group">
                    <label class="param-label">Shift Offset [0 - 25]</label>
                    <input type="number" min="0" max="25" class="param-field" value="${state.shift}" 
                           oninput="EkryptDials.setParams({ shift: parseInt(this.value) || 0 })">
                </div>
            `;
        }

        if (currentAlgo.hasKey) {
            html += `
                <div class="param-input-group">
                    <label class="param-label">Key / Passphrase</label>
                    <input type="text" class="param-field" value="${state.key}" 
                           placeholder="Enter cipher key..."
                           oninput="EkryptDials.setParams({ key: this.value })">
                </div>
            `;
        }

        drawer.innerHTML = html;
    }

    function renderAlgoInfo() {
        const container = document.getElementById('algo-info-display');
        if (!container) return;

        const algos = ALGORITHMS_BY_CATEGORY[state.category] || [];
        const currentAlgo = algos.find(a => a.id === state.algorithm) || algos[0];

        if (!currentAlgo) return;

        container.innerHTML = `
            <div class="algo-info-card">
                <div class="algo-info-title">
                    <span>[${currentAlgo.name}]</span>
                    <span class="status-dot"></span>
                </div>
                <div class="algo-info-meta">
                    <span class="algo-badge">TYPE: ${state.category.toUpperCase()}</span>
                    <span class="algo-badge">RATING: ${currentAlgo.security || 'N/A'}</span>
                    <span class="algo-badge">BLOCK: ${currentAlgo.block || 'N/A'}</span>
                </div>
                <p class="algo-desc">${currentAlgo.desc || ''}</p>
            </div>
        `;
    }

    return {
        init: initLists,
        subscribe,
        getState,
        setCategory,
        setAlgorithm,
        setInput,
        setParams,
        toggleDecrypt,
        triggerLiveProcessing
    };
})();

window.EkryptDials = EkryptDials;
