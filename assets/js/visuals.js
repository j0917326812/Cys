/**
 * CyberShield Portal - Visuals & Dashboard Logic
 * Metrics, Charts, World Map, and Animations.
 */

// --- Dashboard Elements ---
let metricTraffic, metricBlocked, metricCleanRate, metricStatus, statusLight, threatAlerts, logTableBody;
let trafficTrendChartInstance, attackDistChartInstance;
let trafficDataHistory = [400, 380, 420, 390, 450, 410, 380, 430, 400, 420, 390, 410];
const trendMaxPoints = 12;
let attackHistory = [25, 40, 15, 20]; // Initial dummy data for attack distribution

let blockedUpdateInterval = null;
let isPaused = false;
let currentUpdateMs = 2000;

/**
 * Initializes metric element references.
 */
function initializeMetrics() {
    metricTraffic = document.getElementById('metric-traffic');
    metricBlocked = document.getElementById('metric-blocked');
    metricCleanRate = document.getElementById('metric-clean-rate');
    metricStatus = document.getElementById('metric-status');
    statusLight = document.getElementById('status-light');
    threatAlerts = document.getElementById('threat-alerts');
    logTableBody = document.getElementById('log-table-body');
}

/**
 * Animates a counter from 0 to target.
 */
function animateCounter(el, target, duration = 1000) {
    if (!el) return;
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
        start += increment;
        if (start >= target) {
            el.textContent = Math.floor(target).toLocaleString();
            clearInterval(timer);
        } else {
            el.textContent = Math.floor(start).toLocaleString();
        }
    }, 16);
}

/**
 * Updates the main dashboard metrics.
 */
function updateDashboard() {
    if (isPaused) return;

    // Simulate real-time data
    const traffic = Math.floor(Math.random() * 200 + 350);
    const blocked = Math.floor(Math.random() * 15 + 10);
    const cleanRate = (99.99 - (Math.random() * 0.05)).toFixed(2);

    if (metricTraffic) animateCounter(metricTraffic, traffic);
    if (metricCleanRate) metricCleanRate.textContent = `${cleanRate}%`;

    // Update traffic chart
    if (trafficTrendChartInstance) {
        trafficDataHistory.push(traffic);
        if (trafficDataHistory.length > trendMaxPoints) trafficDataHistory.shift();
        trafficTrendChartInstance.data.datasets[0].data = [...trafficDataHistory];
        trafficTrendChartInstance.update('none');
    }

    // Add random log entry
    addLogEntry(traffic, blocked);
}

/**
 * Updates the blocked attacks counter separately.
 */
function updateBlockedMetric() {
    if (isPaused) return;
    const current = parseInt(metricBlocked?.textContent.replace(/,/g, '') || '0');
    const addition = Math.floor(Math.random() * 3 + 1);
    if (metricBlocked) metricBlocked.textContent = (current + addition).toLocaleString();

    // Update attack distribution chart occasionally
    if (attackDistChartInstance && Math.random() > 0.7) {
        const idx = Math.floor(Math.random() * attackHistory.length);
        attackHistory[idx] += addition;
        attackDistChartInstance.data.datasets[0].data = [...attackHistory];
        attackDistChartInstance.update();
    }
}

/**
 * Adds a new entry to the live threat log.
 */
function addLogEntry(traffic, blocked) {
    if (!logTableBody) return;
    const row = document.createElement('tr');
    const time = new Date().toLocaleTimeString();
    const type = Math.random() > 0.8 ? 'DDoS 攻擊' : (Math.random() > 0.5 ? 'WAF 濾波' : 'SQL 注入嘗試');
    const status = Math.random() > 0.1 ? '已阻擋' : '調查中';
    const statusClass = status === '已阻擋' ? 'status-blocked' : 'status-warn';
    const ip = `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;

    row.innerHTML = `
        <td>${time}</td>
        <td style="font-weight:600; color:#fff;">${type}</td>
        <td style="font-family: monospace; color:var(--muted)">${ip}</td>
        <td><span class="${statusClass}">${status}</span></td>
    `;
    logTableBody.insertBefore(row, logTableBody.firstChild);
    if (logTableBody.children.length > 20) logTableBody.removeChild(logTableBody.lastChild);
}

// --- Dynamic Update Controls ---

function startDynamicUpdates(ms) {
    currentUpdateMs = ms;
    stopDynamicUpdates();
    blockedUpdateInterval = setInterval(() => {
        updateDashboard();
        updateBlockedMetric();
    }, ms);
}

function stopDynamicUpdates() {
    if (blockedUpdateInterval) clearInterval(blockedUpdateInterval);
}

// --- Chart Initializations ---

function initTrafficTrendChart() {
    const ctx = document.getElementById('trafficTrendChart');
    if (!ctx) return;
    if (trafficTrendChartInstance) trafficTrendChartInstance.destroy();

    trafficTrendChartInstance = new Chart(ctx.getContext('2d'), {
        type: 'line',
        data: {
            labels: trafficDataHistory.map((_, i) => `${i + 1}m`),
            datasets: [{
                label: '分路流量 (Gbps)',
                data: trafficDataHistory,
                borderColor: '#00f0f0',
                backgroundColor: 'rgba(0, 240, 240, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { grid: { color: 'rgba(255,255,255,0.05)' }, ticks: { color: '#8892b0' } },
                x: { grid: { display: false }, ticks: { color: '#8892b0' } }
            }
        }
    });
}

function initAttackDistChart() {
    const ctx = document.getElementById('attackDistChart');
    if (!ctx) return;
    if (attackDistChartInstance) attackDistChartInstance.destroy();

    attackDistChartInstance = new Chart(ctx.getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: ['DDOS', 'SQLi', 'XSS', 'Bad Bot'],
            datasets: [{
                data: attackHistory,
                backgroundColor: ['#ff6b6b', '#ffd166', '#00f0f0', '#06d6a0'],
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { position: 'bottom', labels: { color: '#8892b0', boxWidth: 12 } } },
            cutout: '70%'
        }
    });
}

function initSOCRadar() {
    const ctx = document.getElementById('socMaturityChart');
    if (!ctx || typeof Chart === 'undefined') return;
    new Chart(ctx, {
        type: 'radar',
        data: {
            labels: ['ZTNA', 'EDR', 'DLP', 'SIEM', 'E-Mail', 'Cloud'],
            datasets: [{
                label: '當前防護水準',
                data: [85, 90, 65, 80, 75, 70],
                backgroundColor: 'rgba(0, 240, 240, 0.2)',
                borderColor: '#00f0f0',
                pointBackgroundColor: '#00f0f0'
            }]
        },
        options: {
            scales: { r: { angleLines: { color: 'rgba(255,255,255,0.1)' }, grid: { color: 'rgba(255,255,255,0.1)' }, pointLabels: { color: '#fff' }, ticks: { display: false } } },
            plugins: { legend: { display: false } }
        }
    });
}

function updateAIPredictor() {
    const valEl = document.getElementById('risk-index-value');
    const statusEl = document.getElementById('risk-trend-status');
    if (!valEl) return;
    setInterval(() => {
        const val = Math.floor(60 + Math.random() * 20);
        valEl.innerText = val;
        if (statusEl) {
            if (val > 75) {
                statusEl.innerText = '⚠️ 預計風險呈上升趨勢';
                statusEl.style.background = 'var(--warn)';
            } else {
                statusEl.innerText = '✅ 預計局勢趨於穩定';
                statusEl.style.background = 'var(--ok)';
            }
        }
    }, 5000);
}

function initThreatTopology() {
    const canvas = document.getElementById('topologyCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    function draw() {
        const w = canvas.width = canvas.parentElement.clientWidth;
        const h = canvas.height = canvas.parentElement.clientHeight;
        ctx.clearRect(0, 0, w, h);
        const nodes = [
            { x: w * 0.2, y: h * 0.5, label: '攻擊者 (Ext-IP)', color: '#ff6b6b' },
            { x: w * 0.5, y: h * 0.3, label: '防火牆 / WAF', color: '#ffd166' },
            { x: w * 0.5, y: h * 0.7, label: '負載均衡', color: '#00f0f0' },
            { x: w * 0.8, y: h * 0.5, label: '核心數據庫', color: '#ff6b6b' }
        ];
        ctx.strokeStyle = 'rgba(255,255,255,0.2)';
        ctx.beginPath(); ctx.moveTo(nodes[0].x, nodes[0].y); ctx.lineTo(nodes[1].x, nodes[1].y); ctx.lineTo(nodes[3].x, nodes[3].y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(nodes[0].x, nodes[0].y); ctx.lineTo(nodes[2].x, nodes[2].y); ctx.lineTo(nodes[3].x, nodes[3].y); ctx.stroke();
        nodes.forEach(n => {
            ctx.fillStyle = n.color; ctx.beginPath(); ctx.arc(n.x, n.y, 8, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fff'; ctx.font = '10px Arial'; ctx.fillText(n.label, n.x - 20, n.y + 20);
        });
    }
    draw();
    document.getElementById('refresh-topology-btn')?.addEventListener('click', draw);
}

// --- World Map Logic ---

let mapNodes = [
    { id: 'taipei', name: '台北', lat: 26.5, lon: 123.5, status: 'ok', dir: 'right' }, // Shifted NE
    { id: 'tokyo', name: '東京', lat: 35.6, lon: 139.6, status: 'ok', dir: 'right' },
    { id: 'london', name: '倫敦', lat: 53.5, lon: -3.1, status: 'ok', dir: 'left' }, // Shifted NW
    { id: 'newyork', name: '紐約', lat: 40.7, lon: -74.0, status: 'danger', dir: 'left' },
    { id: 'mumbai', name: '孟買', lat: 19.0, lon: 72.8, status: 'ok', dir: 'right' },
    { id: 'dubai', name: '杜拜', lat: 25.2, lon: 55.2, status: 'warn', dir: 'left' },
    { id: 'singapore', name: '新加坡', lat: 1.35, lon: 103.8, status: 'ok', dir: 'right' },
    { id: 'sydney', name: '雪梨', lat: -33.86, lon: 151.2, status: 'ok', dir: 'right' },
    { id: 'frankfurt', name: '法蘭克福', lat: 48.1, lon: 12.6, status: 'ok', dir: 'right' }, // Shifted SE
    { id: 'sanfran', name: '舊金山', lat: 37.7, lon: -122.4, status: 'warn', dir: 'left' },
    { id: 'saopaulo', name: '聖保羅', lat: -23.5, lon: -46.6, status: 'ok', dir: 'right' },
    { id: 'capetown', name: '開普敦', lat: -33.9, lon: 18.4, status: 'ok', dir: 'bottom' },
    { id: 'hongkong', name: '香港', lat: 20.3, lon: 110.1, status: 'ok', dir: 'top' }, // Shifted SW
    { id: 'seattle', name: '西雅圖', lat: 47.6, lon: -122.3, status: 'ok', dir: 'top' },
    { id: 'paris', name: '巴黎', lat: 45.8, lon: 2.3, status: 'ok', dir: 'bottom' }, // Shifted S
    { id: 'beijing', name: '北京', lat: 39.9, lon: 116.4, status: 'ok', dir: 'top' },
    { id: 'losangeles', name: '洛杉磯', lat: 32.0, lon: -116.2, status: 'ok', dir: 'bottom' } // Shifted S
];
let mapParticles = [];

/**
 * Initializes the World Map 2.0 (To be fixed/debugged).
 */
/**
 * Initializes the World Map 2.0 (Holographic 3D Globe).
 */
function initWorldMap2() {
    const canvas = document.getElementById('world-map-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const container = canvas.parentElement;


    let width, height;
    function resize() {
        width = container.clientWidth;
        height = container.clientHeight;

        const dpr = window.devicePixelRatio || 1;
        canvas.width = width * dpr;
        canvas.height = height * dpr;
        canvas.style.width = width + 'px';
        canvas.style.height = height + 'px';
        ctx.resetTransform();
        ctx.scale(dpr, dpr);
    }

    const resizeObserver = new ResizeObserver(() => resize());
    resizeObserver.observe(container);
    window.addEventListener('resize', resize);
    resize();

    // 2D Projection: Equirectangular
    function project2D(lat, lon) {
        // Map lon -180..180 to 0..width
        // Map lat 90..-90 to 0..height
        const x = (lon + 180) * (width / 360);
        const y = (90 - lat) * (height / 180);
        return { x, y };
    }

    function draw() {
        ctx.clearRect(0, 0, width, height);

        // Draw World Grid (Planar)
        ctx.strokeStyle = 'rgba(0, 240, 240, 0.1)';
        ctx.lineWidth = 1;

        // Vertical lines (Longitudes)
        for (let i = 0; i <= 360; i += 30) {
            const x = (i / 360) * width;
            ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, height); ctx.stroke();
        }
        // Horizontal lines (Latitudes)
        for (let i = 0; i <= 180; i += 30) {
            const y = (i / 180) * height;
            ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(width, y); ctx.stroke();
        }

        // Draw World Map Outline (Simplified/Abstract) or just nodes?
        // User asked for "Planar Map", keeping it abstract high-tech is safe.
        // We can draw a rough continent outline if we had data, but for now the grid + nodes serves the "tech" look.

        // Draw Nodes
        mapNodes.forEach(node => {
            const pos = project2D(node.lat, node.lon);

            // Node Dot
            const color = node.status === 'ok' ? '#00f0f0' : (node.status === 'warn' ? '#ffd166' : '#ff6b6b');

            // Glow
            const grad = ctx.createRadialGradient(pos.x, pos.y, 1, pos.x, pos.y, 8);
            grad.addColorStop(0, color);
            grad.addColorStop(1, 'transparent');
            ctx.fillStyle = grad;
            ctx.beginPath(); ctx.arc(pos.x, pos.y, 8, 0, Math.PI * 2); ctx.fill();

            // Text
            ctx.fillStyle = '#fff';
            ctx.font = '12px Inter';
            ctx.fillText(node.name, pos.x + 10, pos.y + 4);
        });

        // Update Scan Line Effect (Planar Scan)
        const time = Date.now() * 0.0005;
        const scanY = (time % 1) * height;
        ctx.strokeStyle = 'rgba(0, 240, 240, 0.3)';
        ctx.beginPath(); ctx.moveTo(0, scanY); ctx.lineTo(width, scanY); ctx.stroke();

        requestAnimationFrame(draw);
    }

    // Stub for future particle effects if needed
    function updateAndDrawParticles(ctx) { }

    draw();
}

/**
 * Starts attack pulses animation on SVG (Old map logic preservation).
 */
function startAttackPulses() {
    const parent = document.getElementById('attack-pulses');
    if (!parent) return;
    const nodes = Array.from(document.querySelectorAll('.map-node'));

    setInterval(() => {
        if (document.hidden || !document.getElementById('home').classList.contains('active')) return;
        if (Math.random() > 0.4) return;

        const from = nodes[Math.floor(Math.random() * nodes.length)];
        const to = nodes[Math.floor(Math.random() * nodes.length)];
        if (!from || !to || from === to) return;

        const x1 = from.getAttribute('cx'), y1 = from.getAttribute('cy');
        const x2 = to.getAttribute('cx'), y2 = to.getAttribute('cy');

        const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
        const dx = x2 - x1, dy = y2 - y1;
        const dr = Math.sqrt(dx * dx + dy * dy);
        path.setAttribute("d", `M${x1},${y1}A${dr},${dr} 0 0,1 ${x2},${y2}`);
        path.setAttribute("fill", "none");
        path.setAttribute("stroke", "var(--accent)");
        path.setAttribute("stroke-width", "2");
        path.setAttribute("stroke-dasharray", "10,10");
        path.style.opacity = "0.7";

        const animation = path.animate([
            { strokeDashoffset: 100, opacity: 0 },
            { strokeDashoffset: 0, opacity: 0.8, offset: 0.2 },
            { strokeDashoffset: -100, opacity: 0 }
        ], { duration: 2000, easing: 'linear' });

        parent.appendChild(path);
        animation.onfinish = () => path.remove();
    }, 1000);
}

// --- Data Export Functions ---

function exportDashboardCSV() {
    const rows = [
        ["Metric", "Value"],
        ["Inbound Traffic", metricTraffic?.textContent || "0"],
        ["Blocked Attacks", metricBlocked?.textContent || "0"],
        ["Clean Rate", metricCleanRate?.textContent || "0%"]
    ];
    const csv = rows.map(r => r.join(",")).join("\n");
    downloadBlob("dashboard_metrics.csv", csv, "text/csv");
}

function downloadChartPNG(canvasId, filename) {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const url = canvas.toDataURL("image/png");
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
}

async function exportChartsPNG() {
    downloadChartPNG('trafficTrendChart', 'traffic_trend.png');
    downloadChartPNG('attackDistChart', 'attack_distribution.png');
}

async function exportZipReport() {
    if (typeof JSZip === 'undefined') {
        alert("JSZip 尚未載入完成。");
        return;
    }
    const zip = new JSZip();
    zip.file("metrics.csv", [
        ["Metric", "Value"],
        ["Inbound Traffic", metricTraffic?.textContent || "0"],
        ["Blocked Attacks", metricBlocked?.textContent || "0"]
    ].map(r => r.join(",")).join("\n"));

    const content = await zip.generateAsync({ type: "blob" });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(content);
    a.download = "CyberShield_Report.zip";
    a.click();
}

function downloadBlob(filename, content, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

async function exportPDFReport() {
    const btn = document.getElementById('export-pdf-report-btn');
    if (!btn || typeof jspdf === 'undefined' || typeof html2canvas === 'undefined') {
        alert("PDF 函式庫尚未載入完成。");
        return;
    }
    btn.classList.add('loading');
    try {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF('p', 'mm', 'a4');
        const dashboard = document.getElementById('home');

        const hiddenEls = dashboard.querySelectorAll('button, .top-bar, #api-key-input, label');
        hiddenEls.forEach(el => el.style.visibility = 'hidden');

        const canvas = await html2canvas(dashboard, {
            backgroundColor: getComputedStyle(document.documentElement).getPropertyValue('--bg').trim(),
            scale: 2,
            useCORS: true
        });
        const imgData = canvas.toDataURL('image/png');
        const imgProps = doc.getImageProperties(imgData);
        const pdfWidth = doc.internal.pageSize.getWidth();
        const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

        doc.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
        doc.save(`CyberShield_Report_${new Date().getTime()}.pdf`);

        hiddenEls.forEach(el => el.style.visibility = 'visible');
    } catch (err) {
        console.error("PDF Export failed", err);
        alert("PDF 導出失敗：" + err.message);
    } finally {
        btn.classList.remove('loading');
    }
}

// --- New Modules Logic ---

/**
 * Initializes the AI War Room dynamic content.
 */
function initAIWarRoom() {
    const summaryEl = document.getElementById('ai-war-room-summary');
    const tacticalEl = document.getElementById('ai-tactical-output');
    if (!summaryEl || !tacticalEl) return;

    summaryEl.innerHTML = `
        <div style="color:var(--accent); font-weight:700; margin-bottom:1rem;">[COMMANDER INITIALIZING...]</div>
        <p>當前全球威脅等級：<b>中等 (Elevated)</b></p>
        <p>偵測到針對亞太地區金融機構的掃描活動增加。AI 建議加強邊境 WAF 規則與封鎖已知惡意 IP 段。</p>
        <div style="margin-top:1rem; border-top:1px solid var(--glass-border); padding-top:1rem; font-size:0.85rem; color:var(--muted);">
            最後分析時間：${new Date().toLocaleTimeString()}
        </div>
    `;

    tacticalEl.innerHTML = `
        <div class="tactical-node"><span>MFA 強化率</span><span style="color:var(--ok)">+15%</span></div>
        <div class="tactical-node"><span>漏洞補丁進度</span><span>88/90</span></div>
        <div class="tactical-node"><span>主動防禦腳本</span><span>已就緒</span></div>
    `;

    const refreshBtn = document.getElementById('refresh-ai-summary');
    if (refreshBtn) {
        refreshBtn.onclick = () => {
            summaryEl.innerHTML = '正在重新產生戰情報告...';
            setTimeout(() => initAIWarRoom(), 1500);
        };
    }
}

/**
 * Loads mock intelligence feed items.
 */
function initIntelligenceFeed() {
    const container = document.getElementById('intel-feed-container');
    if (!container) return;

    const feeds = [
        { title: "[CVE-2024-XXXX] 關鍵漏洞警報", body: "某知名防火牆軟體發現遠端程式碼執行漏洞，建議立即更新。", date: "2小時前" },
        { title: "新型勒索軟體 'CyberVortex' 出現", body: "該病毒主要透過網路釣魚傳播，請提醒員工注意郵件安全。", date: "5小時前" },
        { title: "全球基礎設施 DDoS 攻擊趨勢報告", body: "2024年第四季 DDoS 攻擊規模較去年增長 40%。", date: "1天前" }
    ];

    container.innerHTML = feeds.map(f => `
        <div class="intel-item">
            <div style="font-weight:700; color:var(--accent); margin-bottom:0.25rem;">${f.title}</div>
            <div style="font-size:0.85rem; color:var(--text);">${f.body}</div>
            <div style="font-size:0.7rem; color:var(--muted); margin-top:0.5rem;">${f.date}</div>
        </div>
    `).join('');
}

/**
 * Simulates system health ping.
 */
function updateSystemHealth() {
    const pingEl = document.getElementById('health-ping');
    if (!pingEl) return;
    setInterval(() => {
        const ping = Math.floor(Math.random() * 15 + 10);
        pingEl.textContent = `${ping}ms`;
        pingEl.style.color = ping > 50 ? 'var(--warn)' : 'var(--ok)';
    }, 3000);
}
