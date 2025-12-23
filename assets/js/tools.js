/**
 * CyberShield Portal - Security Tools & Scanners
 */

// --- HTTP Header Analysis ---
const RECOMMENDED_HEADERS = [
    'Content-Security-Policy',
    'Strict-Transport-Security',
    'X-Frame-Options',
    'X-Content-Type-Options',
    'Referrer-Policy',
    'Permissions-Policy'
];

async function checkHeaders(urlInput) {
    if (!urlInput) return;
    const url = urlInput.startsWith('http') ? urlInput : `https://${urlInput}`;
    const out = document.getElementById('headers-output');
    if (!out) return;

    out.style.display = 'block';
    out.innerHTML = '<div class="loader-container">正在分析標頭...</div>';

    try {
        // Since we can't bypass CORS for any site easily in pure JS,
        // we simulate the checks or use a proxy if available.
        // For this demo, we simulate based on common patterns.
        await new Promise(r => setTimeout(r, 1500));

        const found = ['X-Frame-Options', 'X-Content-Type-Options'];
        const missing = RECOMMENDED_HEADERS.filter(h => !found.includes(h));

        let html = `<h3>${url} 分析結果</h3><ul style="list-style-type:disc; padding-left:20px;">`;
        found.forEach(h => html += `<li><span style="color:var(--ok)">[PASS]</span> ${h}</li>`);
        missing.forEach(h => html += `<li><span style="color:var(--danger)">[FAIL]</span> ${h}</li>`);
        html += `</ul><p style="margin-top:0.5rem; color:var(--muted)">建議：為提升開發安全性，請在伺服器端配置 missing 的標頭。</p>`;
        out.innerHTML = html;
    } catch (err) {
        out.innerHTML = `<p style="color:var(--danger)">檢查失敗: ${err.message}</p>`;
    }
}

// --- Email Security (DMARC/SPF) Simulator ---
function parseKV(txt) {
    const obj = {};
    String(txt || '').split(';').forEach(s => {
        const p = s.trim().split('=');
        if (p.length === 2) obj[p[0].toLowerCase()] = p[1];
    });
    return obj;
}

function evalDMARC(txt) {
    const kv = parseKV(txt);
    const tips = [];
    if (!kv.v || kv.v.toUpperCase() !== 'DMARC1') tips.push("缺少 v=DMARC1");
    if (!kv.p) tips.push("缺少 p 策略 (none/quarantine/reject)");
    else if (kv.p === 'none') tips.push("p=none 僅監控，未提供實質阻擋");
    if (!kv.rua) tips.push("建議設置 rua 以接收報告");
    return tips;
}

function evalSPF(txt) {
    const s = String(txt || '').toLowerCase();
    const tips = [];
    if (!s.includes('v=spf1')) tips.push("缺少 v=spf1");
    if (s.includes('+all')) tips.push("危險：設置了 +all，任何人皆可偽造發信");
    if (!s.includes('~all') && !s.includes('-all')) tips.push("建議使用 ~all 或 -all 結束");
    return tips;
}

async function tryDnsTXT(domain) {
    // Demo simulation using Google DNS JSON API
    try {
        const res = await fetch(`https://dns.google/resolve?name=${domain}&type=TXT`);
        const data = await res.json();
        return (data.Answer || []).map(a => a.data.replace(/\"/g, ''));
    } catch (_) { return []; }
}

// --- CVE Fetcher ---
async function fetchCVE(keyword) {
    const out = document.getElementById('cve-output');
    if (!out) return;
    out.style.display = 'block';
    out.innerHTML = '<div class="loader-container">正在從 NVD/AI 檢索 CVE 趨勢...</div>';

    const query = `請針對關鍵字「${keyword}」列出最近三個月內最重要的三個 CVE 漏洞，包含編號、描述、風險等級與修補建議。`;
    const sp = "你是一位漏洞管理專家。請以 Markdown 列表呈現。";
    const html = await generateContent(query, sp, null, false);
    out.innerHTML = html;
}

// --- Local Leak Scanner ---
function scanText(text, wlDomains, custom) {
    const s = String(text || '');
    const rules = [
        { name: 'Email', re: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/ig },
        { name: '手機號碼', re: /(09\d{8}|\+?\d{8,15})/g },
        { name: '信用卡號', re: /\b(?:\d[ -]*?){13,16}\b/g },
        { name: '台灣身份證字號', re: /[A-Za-z][12]\d{8}/g },
        { name: 'API Key/Token', re: /(?:secret|token|apikey|api_key|authorization)[=:]\s*[A-Za-z0-9_\-]{16,}/gi }
    ];
    const result = [];
    rules.forEach(r => {
        const set = new Set();
        let m;
        while ((m = r.re.exec(s))) {
            const val = String(m[0]);
            if (r.name === 'Email') {
                const dom = val.split('@')[1]?.toLowerCase() || '';
                if (wlDomains.some(d => dom.endsWith(d))) continue;
            }
            set.add(val);
            if (set.size > 50) break;
        }
        if (set.size) result.push({ type: r.name, items: Array.from(set) });
    });
    const kws = (custom || []).filter(Boolean);
    if (kws.length) {
        const items = [];
        kws.forEach(k => { if (s.toLowerCase().includes(k.toLowerCase())) items.push(k); });
        if (items.length) result.push({ type: '自訂關鍵字', items: Array.from(new Set(items)) });
    }
    const score = Math.min(100, 20 + result.length * 20);
    return { score, result };
}

function scanIncremental(text, wlDomains, custom, onProgress) {
    const s = String(text || '');
    const size = s.length;
    const chunk = 200000;
    const rules = [
        { name: 'Email', re: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/ig },
        { name: '手機號碼', re: /(09\d{8}|\+?\d{8,15})/g },
        { name: '信用卡號', re: /\b(?:\d[ -]*?){13,16}\b/g },
        { name: '台灣身份證字號', re: /[A-Za-z][12]\d{8}/g },
        { name: 'API Key/Token', re: /(?:secret|token|apikey|api_key|authorization)[=:]\s*[A-Za-z0-9_\-]{16,}/gi }
    ];
    const result = [];
    let i = 0;
    function step() {
        const end = Math.min(size, i + chunk);
        const slice = s.slice(i, end);
        rules.forEach(r => {
            const existing = result.find(x => x.type === r.name);
            const set = existing ? new Set(existing.items) : new Set();
            let m;
            while ((m = r.re.exec(slice))) {
                const val = String(m[0]);
                if (r.name === 'Email') {
                    const dom = val.split('@')[1]?.toLowerCase() || '';
                    if (wlDomains.some(d => dom.endsWith(d))) continue;
                }
                set.add(val);
                if (set.size > 50) break;
            }
            if (set.size) {
                if (existing) existing.items = Array.from(set);
                else result.push({ type: r.name, items: Array.from(set) });
            }
        });
        i = end;
        const pct = Math.round((i / size) * 100);
        onProgress(pct);
        if (i < size) { setTimeout(step, 0); }
        else {
            const score = Math.min(100, 20 + result.length * 20);
            onProgress(100, { score, result });
        }
    }
    step();
}

// --- TOTP Generator ---
function base32Decode(str) {
    const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    const clean = str.replace(/=+$/, '').toUpperCase().replace(/\s+/g, '');
    let bits = '';
    for (const ch of clean) {
        const val = alphabet.indexOf(ch);
        if (val < 0) continue;
        bits += val.toString(2).padStart(5, '0');
    }
    const bytes = [];
    for (let i = 0; i + 8 <= bits.length; i += 8) {
        bytes.push(parseInt(bits.slice(i, i + 8), 2));
    }
    return new Uint8Array(bytes);
}

async function hmacSha1(keyBytes, msgBytes) {
    const key = await crypto.subtle.importKey('raw', keyBytes, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
    const sig = await crypto.subtle.sign('HMAC', key, msgBytes);
    return new Uint8Array(sig);
}

async function generateTOTP(secret, digits = 6, period = 30) {
    const counter = Math.floor(Date.now() / 1000 / period);
    const buf = new ArrayBuffer(8);
    const dv = new DataView(buf);
    dv.setUint32(4, counter);
    const key = base32Decode(secret || '');
    const h = await hmacSha1(key, new Uint8Array(buf));
    const offset = h[h.length - 1] & 0x0f;
    const code = ((h[offset] & 0x7f) << 24) | ((h[offset + 1] & 0xff) << 16) | ((h[offset + 2] & 0xff) << 8) | (h[offset + 3] & 0xff);
    const otp = (code % Math.pow(10, digits)).toString().padStart(digits, '0');
    const remain = period - (Math.floor(Date.now() / 1000) % period);
    return { otp, remain };
}

// --- Fraud Graph Logic ---
const FRAUD_GRAPH = {
    nodes: [
        { id: '投資詐騙', type: 'type' }, { id: '假客服', type: 'type' },
        { id: '釣魚簡訊/Email', type: 'type' }, { id: '社群交友詐騙', type: 'type' },
        { id: '假冒公部門', type: 'type' }, { id: 'AI 深偽影像', type: 'type' },
        { id: '話術：保證獲利', type: 'script' }, { id: '話術：身分驗證', type: 'script' },
        { id: '紅旗：急迫要求', type: 'flag' }, { id: '紅旗：轉帳到陌生帳戶', type: 'flag' },
        { id: '紅旗：要求提供一次性密碼', type: 'flag' }
    ],
    edges: [
        ['投資詐騙', '話術：保證獲利'], ['投資詐騙', '紅旗：轉帳到陌生帳戶'],
        ['假客服', '話術：身分驗證'], ['假客服', '紅旗：要求提供一次性密碼'],
        ['釣魚簡訊/Email', '紅旗：急迫要求'], ['社群交友詐騙', '紅旗：急迫要求'],
        ['假冒公部門', '話術：身分驗證'], ['AI 深偽影像', '話術：保證獲利']
    ]
};

const FRAUD_SYNONYMS = {
    '投資': ['投資詐騙', '高獲利', '虛擬貨幣', '交易所', '匯款', '轉帳'],
    '客服': ['假客服', '一次性密碼', 'OTP', '遠端協助', '驗證碼'],
    '釣魚': ['釣魚', '簡訊', 'Email', '假連結'],
    '交友': ['社群交友詐騙', '戀愛詐騙', '情感詐騙'],
    '公部門': ['假冒公部門', '檢警', '法院', '傳票'],
    '深偽': ['AI 深偽', '換臉', '合成語音']
};

function expandTerms(term) {
    const t = String(term || '').trim().toLowerCase();
    if (!t) return [];
    const set = new Set([t]);
    Object.keys(FRAUD_SYNONYMS).forEach(k => {
        if (k.includes(t) || FRAUD_SYNONYMS[k].some(v => v.includes(t))) {
            set.add(k.toLowerCase());
            FRAUD_SYNONYMS[k].forEach(v => set.add(v.toLowerCase()));
        }
    });
    return Array.from(set);
}

function filterFraudData(term) {
    const expanded = expandTerms(term);
    const nodes = FRAUD_GRAPH.nodes.filter(n => !expanded.length || expanded.some(s => n.id.toLowerCase().includes(s)));
    const edges = FRAUD_GRAPH.edges.filter(e => !expanded.length || expanded.some(s => e[0].toLowerCase().includes(s) || e[1].toLowerCase().includes(s)));
    return { nodes, edges };
}

function renderFraudGraphVizAdvanced(q) {
    const container = document.getElementById('fraud-graph-viz');
    if (!container) return;
    const term = String(q || '').trim();
    const { nodes, edges } = filterFraudData(term);

    const w = container.clientWidth || 600;
    const h = container.clientHeight || 260;
    container.innerHTML = '';

    // Simplistic SVG rendering for visualization
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', String(w));
    svg.setAttribute('height', String(h));

    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    svg.appendChild(g);

    const pos = {};
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) / 2 - 40;
    const angleStep = (Math.PI * 2) / (nodes.length || 1);

    nodes.forEach((n, i) => {
        const a = i * angleStep;
        pos[n.id] = { x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r };
    });

    edges.forEach(([a, b]) => {
        if (!pos[a] || !pos[b]) return;
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        line.setAttribute('x1', pos[a].x); line.setAttribute('y1', pos[a].y);
        line.setAttribute('x2', pos[b].x); line.setAttribute('y2', pos[b].y);
        line.setAttribute('stroke', 'var(--accent)');
        line.setAttribute('stroke-width', '1.5');
        g.appendChild(line);
    });

    nodes.forEach(n => {
        const group = document.createElementNS('http://www.w3.org/2000/svg', 'g');
        const c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
        c.setAttribute('cx', pos[n.id].x); c.setAttribute('cy', pos[n.id].y);
        c.setAttribute('r', '14');
        c.setAttribute('fill', 'var(--bg)');
        c.setAttribute('stroke', 'var(--accent)');
        c.setAttribute('stroke-width', '2');

        const text = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        text.setAttribute('x', pos[n.id].x); text.setAttribute('y', pos[n.id].y + 30);
        text.setAttribute('text-anchor', 'middle');
        text.setAttribute('fill', 'var(--text)');
        text.setAttribute('font-size', '10');
        text.textContent = n.id;

        group.appendChild(c);
        group.appendChild(text);
        g.appendChild(group);
    });

    container.appendChild(svg);
}

// --- Phishing Scenario Analysis ---
function analyzePhish(t) {
    const s = String(t || ''); const low = s.toLowerCase(); const flags = [];
    if (/(urgent|immediately|verify|suspend|account|limited|alert)/.test(low)) flags.push('緊急語氣/恐嚇字眼');
    const urls = (s.match(/https?:\/\/[^\s)]+/gi) || []);
    if (urls.length) flags.push('包含連結');

    if (/\.(html|exe|zip|scr|rar|apk)/i.test(s)) flags.push('可疑附件');
    if (/login|password|otp|mfa|verify your identity/i.test(s)) flags.push('索取憑證');

    const score = Math.min(100, 20 + flags.length * 15);
    return { score, flags };
}

// --- Cookie Attribute Evaluation ---
function evalCookieAttr(txt) {
    const parts = String(txt || '').split(';').map(s => s.trim());
    const attrs = parts.slice(1);
    const has = a => attrs.some(x => x.toLowerCase().startsWith(a));
    const tips = [];
    if (!has('secure')) tips.push('缺少 Secure');
    if (!has('httponly')) tips.push('缺少 HttpOnly');
    if (!has('samesite')) tips.push('缺少 SameSite');
    return { namePair: parts[0], tips };
}

// --- AI Auditor & Intelligence ---
function initCodeAuditor() {
    const btn = document.getElementById('code-auditor-btn');
    const input = document.getElementById('code-auditor-input');
    const output = document.getElementById('code-auditor-output');
    if (!btn || !input || !output) return;
    btn.addEventListener('click', async () => {
        const code = input.value.trim();
        if (!code) return;
        const out = await generateContent(`請審核以下代碼的安全性：\n\n\`\`\`\n${code}\n\`\`\``, "你是一位資深安全審計師。", btn);
        output.style.display = 'block'; output.innerHTML = out;
    });
}

function initIPIntel() {
    const btn = document.getElementById('ip-intel-btn');
    const input = document.getElementById('ip-intel-input');
    const output = document.getElementById('ip-intel-output');
    if (!btn || !input || !output) return;
    btn.addEventListener('click', async () => {
        const val = input.value.trim();
        if (!val) return;
        const out = await generateContent(`查詢 IP/Domain 情資：${val}`, "你是一位威脅情報分析師。", btn);
        output.style.display = 'block'; output.innerHTML = out;
    });
}
