// --- External Libraries Loader ---
window.__externals = [
    { src: 'https://unpkg.com/chart.js@3.9.1/dist/chart.min.js' },
    { src: 'https://cdnjs.cloudflare.com/ajax/libs/chartjs-plugin-datalabels/2.2.0/chartjs-plugin-datalabels.min.js', integrity: 'sha512-JPcRR8yFa8mmCsfrw4TNte1ZvF1e3+1SdGMslZvmrzDYxS69J7J49vkFL8u6u8PlPJK+H3voElBtUCzaXj+6ig==' },
    { src: 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js', integrity: 'sha512-XMVd28F1oH/O71fzwBnV7HucLxVwtxf26XV8P4wPk26EDxuGZ91N8bsOttmnomcCD3CS5ZMRL50H0GgOHvegtg==' },
    { src: 'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js' },
    { src: 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js' }
];

async function loadExternals() {
    const head = document.head;
    const loadScript = (lib) => new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = lib.src;
        s.crossOrigin = 'anonymous';
        s.referrerPolicy = 'no-referrer';
        if (lib.integrity) s.integrity = lib.integrity;
        s.onload = res;
        s.onerror = rej;
        head.appendChild(s);
    });
    for (const lib of window.__externals) {
        await loadScript(lib);
    }
}

// --- Global Constants & State ---
const APP_VERSION = "2.1.0-CS";
let API_KEY = ""; // Loaded from storage in initialize
let GROUNDING_ENABLED = true;
let API_VERSION = 'v1beta';
let TEXT_MODEL = 'gemini-1.5-flash';
let TTS_MODEL = 'gemini-1.5-flash';
const MODEL_CANDIDATES_TEXT = ['gemini-1.5-pro', 'gemini-1.5-flash', 'gemini-1.5-flash-8b'];
const MODEL_CANDIDATES_TTS = ['gemini-1.5-flash', 'gemini-1.5-pro'];

// --- Utility Functions ---

/**
 * Ensures external libraries are loaded before proceeding.
 */
async function waitForExternalLibs() {
    const libs = ['Chart', 'JSZip', 'html2canvas', 'jspdf'];
    for (const lib of libs) {
        let count = 0;
        while (typeof window[lib] === 'undefined' && count < 50) {
            await new Promise(r => setTimeout(r, 100));
            count++;
        }
        if (typeof window[lib] === 'undefined') {
            console.warn(`Library ${lib} failed to load in time.`);
        }
    }
}

/**
 * Fetch wrapper with retry logic.
 */
async function fetchWithRetry(url, options, retries = 3) {
    for (let i = 0; i < retries; i++) {
        try {
            const response = await fetch(url, options);
            if (response.ok) return response;
            if (response.status === 429) { // Rate limit
                const wait = Math.pow(2, i) * 1000;
                await new Promise(r => setTimeout(r, wait));
                continue;
            }
            throw new Error(`HTTP ${response.status}`);
        } catch (err) {
            if (i === retries - 1) throw err;
            await new Promise(r => setTimeout(r, 1000));
        }
    }
}

/**
 * Shows a custom modal with content.
 */
function showModal(title, contentHtml) {
    const overlay = document.getElementById('modal-overlay');
    const titleEl = document.getElementById('modal-title');
    const bodyEl = document.getElementById('modal-body');
    if (!overlay || !titleEl || !bodyEl) return;

    titleEl.textContent = title;
    bodyEl.innerHTML = contentHtml;
    overlay.style.display = 'flex';
    document.body.style.overflow = 'hidden';

    const closeBtn = document.getElementById('modal-close');
    const closeModal = () => {
        overlay.style.display = 'none';
        document.body.style.overflow = 'auto';
    };
    closeBtn.onclick = closeModal;
    overlay.onclick = (e) => { if (e.target === overlay) closeModal(); };
}

const NOTIFICATION_MANAGER = {
    container: null,
    init() {
        this.container = document.getElementById('notification-toast-container');
    },
    show(message, type = 'info', duration = 3000) {
        if (!this.container) this.init();

        // Remove existing toasts to prevent stacking (Limit to 1)
        this.container.innerHTML = '';

        const toast = document.createElement('div');
        toast.className = `notification-toast toast-${type}`;
        const icon = type === 'danger' ? '🚨' : (type === 'warn' ? '⚠️' : 'ℹ️');
        toast.innerHTML = `<span>${icon}</span> <div>${message}</div>`;
        this.container.appendChild(toast);

        // Auto remove
        setTimeout(() => {
            // Check if it's still attached (might have been cleared by a newer toast)
            if (toast.parentElement) {
                toast.style.opacity = '0';
                toast.style.transform = 'translateX(50px)';
                setTimeout(() => {
                    if (toast.parentElement) toast.remove();
                }, 400);
            }
        }, duration);
    }
};

const CHATBOT_MANAGER = {
    bubble: null,
    isOpen: false,
    init() {
        this.bubble = document.getElementById('ai-chat-bubble');
        if (this.bubble) {
            this.bubble.addEventListener('click', () => this.toggle());
        }
    },
    toggle() {
        this.isOpen = !this.isOpen;
        if (this.isOpen) {
            showModal('CyberShield AI Assistant', `
                <div style="display:flex; flex-direction:column; gap:1rem; height:450px;">
                    <div id="chat-history" style="flex:1; overflow-y:auto; padding:1rem; background:rgba(0,0,0,0.2); border-radius:12px; font-size:0.9rem;">
                        <div style="color:var(--accent); margin-bottom:1rem;">🤖 CyberShield AI 正在連線中... 系統就緒。請問有什麼我可以幫您的？</div>
                    </div>
                    <div style="display:flex; gap:0.5rem;">
                        <input type="text" id="chat-input" class="form-input" style="flex:1" placeholder="輸入問題，例如：如何防範勒索軟體？">
                        <button id="chat-send-btn" class="btn btn-primary">傳送</button>
                    </div>
                </div>
            `);
            const chatSendBtn = document.getElementById('chat-send-btn');
            const chatInput = document.getElementById('chat-input');
            if (chatSendBtn && chatInput) {
                const sendMessage = async () => {
                    const text = chatInput.value.trim();
                    if (!text) return;
                    const history = document.getElementById('chat-history');
                    history.innerHTML += `<div style="text-align:right; margin-bottom:1rem; color:var(--muted);">You: ${text}</div>`;
                    chatInput.value = '';
                    history.scrollTop = history.scrollHeight;

                    const response = await generateContent(text, "你是一位專業的資安顧問 CyberShield AI。請簡短回答使用者的資安問題。");
                    history.innerHTML += `<div style="margin-bottom:1rem; color:#fff;">🤖: ${response}</div>`;
                    history.scrollTop = history.scrollHeight;
                };
                chatSendBtn.onclick = sendMessage;
                chatInput.onkeypress = (e) => { if (e.key === 'Enter') sendMessage(); };
            }
        }
    }
};

/**
 * Simple HTML Sanitizer.
 */
function sanitizeHTML(str) {
    const temp = document.createElement('div');
    temp.textContent = str;
    let s = temp.innerHTML;
    // Allow basic formatting tags
    s = s.replace(/&lt;br\s*\/?&gt;/gi, '<br>')
        .replace(/&lt;p&gt;/gi, '<p>')
        .replace(/&lt;\/p&gt;/gi, '</p>')
        .replace(/&lt;h3&gt;/gi, '<h3>')
        .replace(/&lt;\/h3&gt;/gi, '</h3>')
        .replace(/&lt;ul&gt;/gi, '<ul>')
        .replace(/&lt;\/ul&gt;/gi, '</ul>')
        .replace(/&lt;li&gt;/gi, '<li>')
        .replace(/&lt;\/li&gt;/gi, '</li>')
        .replace(/&lt;strong&gt;/gi, '<strong>')
        .replace(/&lt;\/strong&gt;/gi, '</strong>')
        .replace(/&lt;em&gt;/gi, '<em>')
        .replace(/&lt;\/em&gt;/gi, '</em>');
    return s;
}

// --- API Content Generation ---

/**
 * Calls Gemini API to generate content.
 */
async function generateContent(query, systemPrompt, btnEl, isLong = false) {
    if (btnEl) btnEl.classList.add('loading');

    // Offline / Demo mode if no API Key
    if (!API_KEY) {
        if (btnEl) btnEl.classList.remove('loading');
        return generateOfflineContent(query);
    }

    const url = `https://generativelanguage.googleapis.com/${API_VERSION}/models/${TEXT_MODEL}:generateContent?key=${API_KEY}`;
    const payload = {
        contents: [{
            role: 'user',
            parts: [{ text: `${systemPrompt ? systemPrompt + "\n\n" : ""}${query}` }]
        }],
        generationConfig: {
            temperature: 0.7,
            maxOutputTokens: isLong ? 2048 : 1024
        }
    };

    try {
        const response = await fetchWithRetry(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await response.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "無法取得 AI 回應。";
        // Simple Markdown-ish to HTML conversion
        let html = text
            .replace(/### (.*)/g, '<h3>$1</h3>')
            .replace(/\n\n/g, '<br><br>')
            .replace(/\n\* (.*)/g, '<li>$1</li>')
            .replace(/^- (.*)/gm, '<li>$1</li>');

        if (html.includes('<li>')) html = `<ul>${html}</ul>`.replace(/<\/li><ul>/g, '').replace(/<\/ul><ul>/g, '');

        return html;
    } catch (err) {
        console.error("API Error:", err);
        return `<p style="color:var(--danger)">API 請求失敗: ${err.message}</p>` + generateOfflineContent(query);
    } finally {
        if (btnEl) btnEl.classList.remove('loading');
    }
}

/**
 * Fallback content when API is unavailable.
 */
function generateOfflineContent(query) {
    const q = String(query).toLowerCase();

    // 1. 威脅分析與情報 (Threat Analysis)
    if (q.includes('分析') || q.includes('情報') || q.includes('threat')) {
        return `
            <h3>[AI 模擬] 威脅情資分析報告</h3>
            <div style="background:rgba(255,255,255,0.05); padding:1rem; border-radius:8px; margin-top:0.5rem;">
                <p><strong>🎯 識別目標：</strong> 發現潛在的進階持續性威脅 (APT) 跡象。</p>
                <p><strong>⚠️ 風險等級：</strong> <span style="color:var(--warn);">中高 (High-Medium)</span></p>
                <p><strong>🛡️ 建議處置：</strong></p>
                <ul style="padding-left:20px; line-height:1.6;">
                    <li>立即隔離受感染的端點網段 (VLAN 102)。</li>
                    <li>封鎖來自惡意 IP <code>192.168.x.x</code> 的所有連線。</li>
                    <li>強制重置所有管理員帳戶密碼並啟用 MFA。</li>
                </ul>
                <p style="font-size:0.8rem; color:var(--muted); margin-top:0.5rem;">(此為展示模式生成的範例分析，請設定 API Key 以獲得即時運算結果)</p>
            </div>`;
    }

    // 2. 程式碼審計 (Code Auditor)
    if (q.includes('code') || q.includes('auditor') || q.includes('弱點') || q.includes('php') || q.includes('js')) {
        return `
            <h3>[AI 模擬] 程式碼安全審查</h3>
            <div style="background: #0d1117; color: #c9d1d9; padding: 1rem; border-radius: 6px; font-family: monospace; font-size: 0.9rem;">
                <div>[CRITICAL] SQL Injection Detected</div>
                <div style="color:#ff6b6b;">> Line 42: "SELECT * FROM users WHERE id = " + input;</div>
                <br>
                <div><strong>修復建議：</strong></div>
                <div>請使用參數化查詢 (Prepared Statements) 來防止 SQL 注入攻擊。</div>
                <div style="color:#7ee787;">> const sql = "SELECT * FROM users WHERE id = ?";</div>
            </div>`;
    }

    // 3. 釣魚郵件檢測 (Phishing)
    if (q.includes('phishing') || q.includes('釣魚') || q.includes('mail')) {
        return `
            <h3>[AI 模擬] 郵件安全性評估</h3>
            <p><strong>檢測結果：</strong> <span style="color:var(--danger); font-weight:bold;">高風險 (High Risk)</span></p>
            <ul style="margin-top:0.5rem; padding-left:20px;">
                <li>🔴 <strong>寄件者偽造：</strong> 顯示名稱與實際寄件地址網域不符。</li>
                <li>🔴 <strong>急迫性用語：</strong> "立即行動否則停用帳戶" 是典型社交工程手段。</li>
                <li>🟡 <strong>可疑連結：</strong> 按鈕指向未知的短網址服務。</li>
            </ul>
            <p style="color:var(--ok);">✅ 建議：請勿點擊連結，並直接將此信件回報給 IT 部門。</p>`;
    }

    // 4. 品牌風險 (Brand)
    if (q.includes('brand') || q.includes('品牌')) {
        return `
            <h3>[AI 模擬] 品牌冒用風險掃描</h3>
            <p>掃描目標：<strong>您的企業品牌關鍵字</strong></p>
            <table style="width:100%; margin-top:0.5rem; font-size:0.9rem; border-collapse: collapse;">
                <tr style="border-bottom:1px solid rgba(255,255,255,0.1);"><th style="text-align:left;">發現來源</th><th style="text-align:left;">相似度</th><th style="text-align:left;">風險</th></tr>
                <tr><td>examp1e.com</td><td>95%</td><td style="color:var(--danger);">高</td></tr>
                <tr><td>example-shop.net</td><td>82%</td><td style="color:var(--warn);">中</td></tr>
                <tr><td>FB 粉絲團 - 官方客服(假)</td><td>100%</td><td style="color:var(--danger);">高</td></tr>
            </table>
            <p style="margin-top:0.5rem;">建議立即對上述高風險項目發起商標侵權投訴。</p>`;
    }

    // Default Fallback
    return `
        <h3>[系統就緒] AI 模組待命</h3>
        <p>Gemini AI 引擎已連線並處於待命狀態。</p>
        <p>若要啟用即時線上分析功能，請輸入有效的 API Key。</p>
        <div style="background:rgba(0,240,240,0.1); padding:0.75rem; border-left:3px solid var(--accent); margin-top:0.5rem;">
            <strong>💡 展示模式導覽：</strong><br>
            即便未連網，您仍可瀏覽：
            <ul style="margin:0.5rem 0 0 1.5rem;">
                <li>全球即時威脅地圖 (Live Map)</li>
                <li>50+ 互動式資安課程</li>
                <li>模擬工具檢測結果</li>
            </ul>
        </div>`;
}

// --- Global Search Utility ---
function initGlobalSearch() {
    const input = document.getElementById('global-search-input');
    const dropdown = document.getElementById('search-results-dropdown');

    if (!input || !dropdown) return;

    const searchableItems = [
        { name: '首頁 (Home)', target: 'home', icon: '🏠' },
        { name: '數據中樞 (Dashboard)', target: 'dashboard', icon: '📊' },
        { name: '全球威脅地圖 (Live Map)', target: 'dashboard', icon: '🌍' },
        { name: 'AI 安全顧問 (Chatbot)', target: 'dashboard', icon: '🤖' },
        { name: 'AI 戰情室 (War Room)', target: 'ai-war-room', icon: '🤖' },
        { name: '合規中心 (Compliance)', target: 'compliance', icon: '⚖️' },
        { name: '威脅情資 (Intelligence)', target: 'intelligence', icon: '🔗' },
        { name: '安全工具箱 (Toolbox)', target: 'learning', icon: '🛠️' },
        { name: '解決方案 (Solutions)', target: 'learning', icon: '💡' },
        { name: '互動資安測驗 (Quiz)', target: 'quiz', icon: '🧩' },
        { name: '技術支援中心 (Support)', target: 'support', icon: '🛠️' },
        { name: '媒體與招募 (Media/Careers)', target: 'media', icon: '🌐' }
    ];

    input.addEventListener('input', (e) => {
        const val = e.target.value.trim().toLowerCase();
        if (!val) {
            dropdown.classList.remove('active');
            return;
        }

        const matches = searchableItems.filter(item =>
            item.name.toLowerCase().includes(val) ||
            item.target.toLowerCase().includes(val)
        );

        if (matches.length > 0) {
            dropdown.innerHTML = matches.map(m => `
                <div class="search-item" onclick="goTo('${m.target}'); document.getElementById('global-search-input').value=''; document.getElementById('search-results-dropdown').classList.remove('active');">
                    <span>${m.icon}</span>
                    <div>
                        <b>${m.name}</b>
                        <div style="font-size:0.75rem; color:var(--muted)">跳轉至相關頁面</div>
                    </div>
                </div>
            `).join('');
            dropdown.classList.add('active');
        } else {
            dropdown.innerHTML = `<div class="search-item" style="cursor:default; opacity:0.6;">未找到相符的模組...</div>`;
            dropdown.classList.add('active');
        }
    });

    document.addEventListener('click', (e) => {
        if (!input.contains(e.target) && !dropdown.contains(e.target)) {
            dropdown.classList.remove('active');
        }
    });
}

// --- Navigation & Routing ---

const sections = document.querySelectorAll('.section');
const navLinks = document.querySelectorAll('.nav-list a');

/**
 * Navigates to a specific section by ID.
 */
function goTo(targetId) {
    sections.forEach(s => s.classList.remove('active'));
    navLinks.forEach(l => l.classList.remove('active'));

    const targetSection = document.getElementById(targetId);
    const targetLink = document.querySelector(`a[data-target="${targetId}"]`);

    if (targetSection) targetSection.classList.add('active');
    if (targetLink) targetLink.classList.add('active');

    // Section-specific initializations
    if (targetId === 'dashboard') {
        if (typeof initTrafficTrendChart === 'function') initTrafficTrendChart();
        if (typeof initAttackDistChart === 'function') initAttackDistChart();
    } else if (targetId === 'quiz') {
        if (typeof initQuiz === 'function') {
            if (typeof currentQuestionIndex !== 'undefined' && currentQuestionIndex === -1) {
                initQuiz();
            }
        }
    } else if (targetId === 'ai-war-room') {
        if (typeof initAIWarRoom === 'function') initAIWarRoom();
    } else if (targetId === 'intelligence') {
        if (typeof initIntelligenceFeed === 'function') initIntelligenceFeed();
    }
}

// --- Event Listeners for Navigation ---
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        const targetId = e.currentTarget.getAttribute('data-target');
        history.pushState(null, '', `#${targetId}`);
        goTo(targetId);
    });
});

window.addEventListener('popstate', () => {
    goTo(location.hash ? location.hash.replace('#', '') : 'home');
});

// --- Initialization Orchestration ---

window.onload = async function () {
    // 0. Load External Libraries
    await loadExternals();

    // 1. Load configuration from storage
    const savedKey = localStorage.getItem('API_KEY');
    const apiInput = document.getElementById('api-key-input');
    if (savedKey) {
        API_KEY = savedKey;
        if (apiInput) apiInput.value = API_KEY;
    }

    // 2. Wait for external libraries
    await waitForExternalLibs();

    // 3. Initialize UI Components (if functions exist from other files)
    try {
        if (typeof loadQuestionBank === 'function') await loadQuestionBank();
        if (typeof renderScrollers === 'function') renderScrollers();
        if (typeof initializeMetrics === 'function') initializeMetrics();
        if (typeof updateDashboard === 'function') updateDashboard();
        if (typeof updateBlockedMetric === 'function') updateBlockedMetric();
        if (typeof startDynamicUpdates === 'function') startDynamicUpdates(2000);

        // Core UI features
        if (typeof initGlobalSearch === 'function') initGlobalSearch();
        if (typeof initThemeDots === 'function') initThemeDots();
        if (typeof initWorldMap2 === 'function') initWorldMap2();
        if (typeof initSOCRadar === 'function') initSOCRadar();
        if (typeof updateAIPredictor === 'function') updateAIPredictor();
        if (typeof initThreatTopology === 'function') initThreatTopology();
        if (typeof initDarkWebMonitor === 'function') initDarkWebMonitor();
        if (typeof initPlaybooks === 'function') initPlaybooks();
        if (typeof initBrandRisk === 'function') initBrandRisk();
        if (typeof initResponsibilityLab === 'function') initResponsibilityLab();
        if (typeof initCodeAuditor === 'function') initCodeAuditor();
        if (typeof initIPIntel === 'function') initIPIntel();
        if (typeof initPhishingChallenge === 'function') initPhishingChallenge();
        if (typeof renderLeaderboard === 'function') renderLeaderboard();

        // 4. Initialize New Premium Features
        CHATBOT_MANAGER.init();
        NOTIFICATION_MANAGER.init();
        setTimeout(() => {
            NOTIFICATION_MANAGER.show('歡迎回到 CyberShield 安全指揮中心。所有監測節點正常運行中。', 'info');
        }, 1500);
        setTimeout(() => {
            if (Math.random() > 0.5) {
                NOTIFICATION_MANAGER.show('偵測到來自異常國家的流量，已自動列入觀察清單。', 'warn');
            }
        }, 8000);

        // 5. Initialize Portal Module Extensions
        if (typeof initAIWarRoom === 'function') initAIWarRoom();
        if (typeof initIntelligenceFeed === 'function') initIntelligenceFeed();
        if (typeof updateSystemHealth === 'function') updateSystemHealth();
        if (typeof initThemeDots === 'function') initThemeDots();

        // Connect Export Buttons
        const pdfBtn = document.getElementById('export-pdf-report-btn');
        if (pdfBtn && typeof exportPDFReport === 'function') {
            pdfBtn.addEventListener('click', exportPDFReport);
        }

        const csvBtn = document.getElementById('export-csv-btn');
        if (csvBtn && typeof exportDashboardCSV === 'function') {
            csvBtn.addEventListener('click', exportDashboardCSV);
        }

        const pngBtn = document.getElementById('export-png-btn');
        if (pngBtn && typeof exportChartsPNG === 'function') {
            pngBtn.addEventListener('click', exportChartsPNG);
        }

        const zipBtn = document.getElementById('export-zip-btn');
        if (zipBtn && typeof exportZipReport === 'function') {
            zipBtn.addEventListener('click', exportZipReport);
        }

        // Save API Key Button
        const saveKeyBtn = document.getElementById('save-api-key-btn');
        if (saveKeyBtn) {
            saveKeyBtn.addEventListener('click', () => {
                const val = document.getElementById('api-key-input')?.value;
                const noSave = document.getElementById('api-nosave')?.checked;
                if (val) {
                    API_KEY = val;
                    if (!noSave) localStorage.setItem('API_KEY', val);
                    else localStorage.removeItem('API_KEY');
                    showToast('✅ API Key 已儲存更新');
                } else {
                    showToast('⚠️ 請輸入有效的 API Key');
                }
            });
        }

        // Pause Update Toggle
        const pauseBtn = document.getElementById('pause-toggle');
        if (pauseBtn) {
            pauseBtn.addEventListener('click', () => {
                isPaused = !isPaused;
                pauseBtn.innerHTML = isPaused ? '▶️ 恢復更新' : '⏸️ 暫停更新';
                pauseBtn.classList.toggle('btn-secondary');
                pauseBtn.classList.toggle('btn-warn');
                showToast(isPaused ? '⏸️ 儀表板更新已暫停' : '▶️ 儀表板更新已恢復');
            });
        }

        // Infosec Intro Button (Mock/AI)
        const introBtn = document.getElementById('infosec-intro-btn');
        const introOut = document.getElementById('infosec-intro-output');
        if (introBtn && introOut) {
            introBtn.addEventListener('click', async () => {
                if (typeof generateContent === 'function') {
                    const prompt = "請用適合新手的語氣，解釋為什麼資訊安全對現代企業至關重要。請包含三個關鍵理由。";
                    const system = "你是一位資深資安顧問。";
                    introOut.style.display = 'block';
                    introOut.innerHTML = '<div class="loader-container">正在生成資安介紹...</div>';
                    const text = await generateContent(prompt, system, introBtn);
                    introOut.innerHTML = text;
                } else {
                    showToast('⚠️ AI 模組尚未就緒');
                }
            });
        }

        // Finalize navigation
        const initialTarget = location.hash ? location.hash.replace('#', '') : 'home';
        goTo(initialTarget);

        // Homepage Intro
        const visionBtn = document.getElementById('generate-vision-btn');
        if (visionBtn && typeof generateVision === 'function') {
            visionBtn.addEventListener('click', generateVision);
        }

        // Toolbox: Headers Check
        const headersBtn = document.getElementById('headers-check-btn');
        if (headersBtn && typeof checkHeaders === 'function') {
            headersBtn.addEventListener('click', () => {
                const url = document.getElementById('headers-url-input')?.value;
                checkHeaders(url);
            });
        }


        // Sidebar Toggle for Mobile
        const sidebarToggle = document.getElementById('sidebar-toggle');
        const sidebar = document.querySelector('.sidebar');
        if (sidebarToggle && sidebar) {
            sidebarToggle.addEventListener('click', () => {
                sidebar.classList.toggle('active');
            });

            // Close sidebar when clicking outside on mobile
            document.addEventListener('click', (e) => {
                if (window.innerWidth <= 1024 &&
                    sidebar.classList.contains('active') &&
                    !sidebar.contains(e.target) &&
                    !sidebarToggle.contains(e.target)) {
                    sidebar.classList.remove('active');
                }
            });
        }

        // ==========================================
        // Mock Functionality for New Buttons
        // ==========================================

        // News Button
        const readNewsBtn = document.getElementById('read-news-btn');
        if (readNewsBtn) {
            readNewsBtn.addEventListener('click', () => {
                showModal('2024 年度亞洲最佳資安創新解決方案獎', `
                    <p>我們很榮幸地宣布，CyberShield 在本次亞洲資安大獎中脫穎而出，榮獲「最佳創新解決方案」殊榮。</p>
                    <p>評審團一致認為，CyberShield 結合 AI 技術與即時威脅監控的平台架構，為企業提供了前所未有的防護能力。</p>
                    <p class="mt-2 text-muted">感謝所有合作夥伴與客戶的支持！</p>
                `);
            });
        }

        // Download Assets Button
        const downloadAssetsBtn = document.getElementById('download-assets-btn');
        if (downloadAssetsBtn) {
            downloadAssetsBtn.addEventListener('click', () => {
                showToast('📦 正在打包媒體資源包...', 3000);
                setTimeout(() => {
                    showToast('✅ 下載已開始 (模擬)', 3000);
                }, 1500);
            });
        }

        // Recruitment Button
        const recruitmentBtn = document.getElementById('recruitment-list-btn');
        if (recruitmentBtn) {
            recruitmentBtn.addEventListener('click', () => {
                showModal('🔥 目前開放職缺', `
                    <p>歡迎加入我們的團隊！以下職缺熱烈招募中：</p>
                    <ul style="padding-left:1.5rem; margin-top:1rem; line-height:1.6;">
                        <li><strong>高級資安架構師:</strong> 負責規劃企業級安全架構，需 5 年以上經驗。</li>
                        <li><strong>滲透測試工程師:</strong> 執行紅白隊演練，挖掘潛在漏洞。</li>
                        <li><strong>威脅情報分析師:</strong> 分析全球威脅情資並產出報告。</li>
                        <li><strong>SOC 監控工程師:</strong> 24/7 輪班制，第一線事件響應。</li>
                    </ul>
                    <p class="mt-2 text-muted">請將履歷寄至 hr@cybershield.com</p>
                `);
            });
        }

        // Support Form Submission
        const supportForm = document.getElementById('support-form');
        if (supportForm) {
            supportForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const name = document.getElementById('support-name').value;
                if (name) {
                    showToast(`✅ 感謝您，${name}！我們已收到您的建議。`);
                    supportForm.reset();
                } else {
                    showToast('⚠️ 請輸入姓名');
                }
            });
        }

        // Online Ticket Form Submission
        const ticketForm = document.getElementById('online-ticket-form');
        if (ticketForm) {
            ticketForm.addEventListener('submit', (e) => {
                e.preventDefault();
                showToast('✅ 工單已建立！案件編號：#TK-' + Math.floor(Math.random() * 10000));
                ticketForm.reset();
            });
        }

    } catch (err) {
        console.error("Initialization error:", err);
    }
};

// --- Multi-Theme Engine ---

function initThemeDots() {
    const dots = document.querySelectorAll('.theme-dot');
    dots.forEach(dot => {
        dot.addEventListener('click', () => {
            const theme = dot.getAttribute('data-theme');
            setTheme(theme);
        });
    });

    const saved = localStorage.getItem('THEME') || 'quantum';
    setTheme(saved);
}

function setTheme(name) {
    document.documentElement.setAttribute('data-theme', name);
    localStorage.setItem('THEME', name);

    const dots = document.querySelectorAll('.theme-dot');
    dots.forEach(dot => {
        if (dot.getAttribute('data-theme') === name) {
            dot.classList.add('active');
            // Remove inline styles that might interfere with CSS class
            dot.style.borderColor = '';
            dot.style.boxShadow = '';
        } else {
            dot.classList.remove('active');
            dot.style.borderColor = '';
            dot.style.boxShadow = '';
        }
    });

    if (typeof NOTIFICATION_MANAGER !== 'undefined') {
        NOTIFICATION_MANAGER.show(`已切換至 ${getThemeName(name)} 主題`, 'info');
    }
}

function getThemeName(code) {
    const names = {
        'quantum': '量子藍',
        'forest': '翡翠森林',
        'neon': '賽博霓虹',
        'gold': '午夜流金',
        'light': '日光模式'
    };
    return names[code] || code;
}

// Handle API Key saving
document.getElementById('save-api-btn')?.addEventListener('click', () => {
    const apiInput = document.getElementById('api-key-input');
    if (apiInput) {
        API_KEY = apiInput.value.trim();
        localStorage.setItem('API_KEY', API_KEY);
        alert("API Key 已儲存！");
    }
});
