/**
 * CyberShield Portal - Learning Center & Content
 * Quiz engine, TTS, Phishing challenge, and data scrollers.
 */

// --- Data Constants ---
const TOPIC_DEFS_STR = '釣魚:偽造訊息騙取憑證|勒索軟體:加密資料索取贖金|惡意軟體:為破壞或竊取而設計|木馬程式:偽裝合法軟體載入惡意|殭屍網路:受控大量裝置協同行動|零日漏洞:尚未修補的未知弱點|社交工程:利用人性操弄取得存取|SQL注入:以輸入操控資料庫查詢|XSS:在網頁注入惡意腳本|CSRF:偽造用戶請求跨站操作|DoS:使服務無法回應請求|DDoS:多源流量癱瘓服務|MITM:竊聽或篡改中間傳輸|DNS詭計:偽造解析導向惡意站|ARP偽造:欺騙局域網位址對應|暴力破解:大量嘗試密碼登入|弱密碼:易猜測或過短的密碼|密碼重複使用:多站點使用同密碼|雙因素驗證:兩種證據核身|多因素驗證:兩種以上證據核身|RBAC:依角色授權存取|IAM:集中身份與存取管理|PAM:管控特權帳號與會話|最小權限:僅給必要存取|零信任:永不信任持續驗證|ZTNA:零信任網路存取|CASB:雲端存取安全代理|SWG:安全網路閘道|WAF:防護網站應用攻擊|IDS:偵測入侵行為|IPS:偵測並阻擋入侵|SIEM:集中日誌與關聯分析|SOAR:流程自動化與協同回應|EDR:端點威脅偵測與回應|XDR:跨域偵測與回應|MDR:代管偵測與回應服務|DLP:資料外洩防護|資料加密:以算法保護資料機密|TLS:傳輸層加密協議|HTTPS:HTTP加上TLS加密|憑證釘選:限制可接受憑證|HSTS:強制HTTPS傳輸|憑證洩漏:私鑰或憑證外洩|API安全:保護介面與授權|RateLimit:限制請求速率|請求驗證:驗證來源與完整性|JWT:自含式權杖格式|OAuth2:授權框架|OIDC:基於OAuth的身份層|SSO:單一登入多系統|Session固定:攻擊綁定會話ID|Clickjacking:遮蓋誘導錯誤點擊|路徑穿越:越權讀寫檔案路徑|目錄遍歷:列出不應公開的檔案|檔案上傳漏洞:上傳可執行惡意檔|反序列化漏洞:利用物件還原執行|RCE:遠端任意程式執行|SSRF:伺服器端請求偽造|模板注入:在模板語法執行攻擊|物聯網安全:保護連網裝置|OT安全:工控與營運技術防護|雲端共享責任:雲端安全責任分工|CSPM:雲端態勢管理|CWPP:雲工作負載防護|KMS:金鑰管理服務|密鑰管理:生成儲存輪替密鑰|靜態資料加密:存放時加密|傳輸資料加密:傳輸時加密|安全代碼審查:檢視程式安全缺陷|SAST:靜態程式分析|DAST:動態應用測試|IAST:互動式測試|供應鏈攻擊:透過依賴套件入侵|第三方套件風險:外部依賴造成弱點|漏洞管理:盤點與修補弱點|CVE:公開漏洞編號|CVSS:漏洞嚴重度量表|補丁管理:佈署更新修補|安全日誌:紀錄事件與行為|稽核追蹤:保留可追溯證據|事件回應:偵測控制根除復原|取證分析:蒐證與還原事實|威脅狩獵:主動尋找隱匿威脅|紅隊演練:模擬攻擊測試|藍隊防禦:監控與防禦作業|沙箱:隔離執行觀察行為|白名單執行:只允許信任程式|黑名單阻擋:封鎖已知惡意|隱寫術偵測:檢出隱藏資料|可疑行為偵測:分析異常活動|端口掃描:探測開放服務|網路分段:隔離與控管流量|微切分:細粒度網路隔離|NAT:網路位址轉換|防火牆:封鎖或允許連線規則|代理伺服器:中介轉發請求|VPN:加密通道遠端連線|SplitTunneling:部分流量走本地|DNSSEC:DNS資訊驗證|SPF/DKIM/DMARC:郵件信任驗證|郵件安全:防釣魚與惡意附件|Web安全標頭:瀏覽器安全策略|CSP:限制外部資源載入|Referrer-Policy:控制來源資訊傳送|Feature-Policy:限制瀏覽器功能|Content-Security-Policy:同CSP';

const solutions = [
    { title: 'Zero Trust Access', desc: '實施持續驗證，確保只有授權使用者能存取特定資源。', key: 'ztna' },
    { title: 'Cloud Security Posture', desc: '監控雲端配置，防止因錯誤設定導致的資料外洩。', key: 'cspm' },
    { title: 'Endpoint Protection (EDR)', desc: '實時監控終端行為，快速偵測並阻斷惡意程式。', key: 'edr' },
    { title: 'Software Bill of Materials', desc: '管理軟體供應鏈風險，追蹤組件漏洞。', key: 'sbom' },
    { title: 'MFA Enforcement', desc: '強制執行多因素驗證，大幅降低帳號遭竊風險。', key: 'mfa' }
];

// --- User Provided Data Integration ---

const toolbox = [
    { id: 'T01', title: 'Whoscall', type: '防詐', desc: '自動過濾騷擾電話、辨識簡訊來源', trade_off: '需授予通訊錄與電話權限', key: 'tool-01' },
    { id: 'T02', title: '趨勢防詐達人', type: '防詐', desc: 'LINE 機器人，查證網址、查假訊息', trade_off: '需要加入好友，對話會被儲存', key: 'tool-02' },
    { id: 'T03', title: 'Bitwarden', type: '個資', desc: '開源、跨平台的密碼管理員', trade_off: '需自行保管 Master Password', key: 'tool-03' },
    { id: 'T04', title: 'YubiKey', type: '資安', desc: '硬體式安全金鑰，防止帳號被盜', trade_off: '成本較高，需物理隨身攜帶', key: 'tool-04' },
    { id: 'T05', title: 'Proton Mail', type: '隱私', desc: '瑞士加密郵件服務，保護通信內容', trade_off: '免費版容量有限，介面較特殊', key: 'tool-05' },
    { id: 'T06', title: 'DuckDuckGo', type: '隱私', desc: '不追蹤使用者行為的搜尋引擎', trade_off: '搜尋結果在特定本地化內容較少', key: 'tool-06' },
    { id: 'T07', title: 'NordVPN', type: '資安', desc: '加密網路流量，隱藏原始 IP', trade_off: '需付費訂閱，可能降低網速', key: 'tool-07' },
    { id: 'T08', title: '165 官方網站', type: '防詐', desc: '台灣政府反詐騙資料庫、即時報案', trade_off: '資料查證需人工時間', key: 'tool-08' }
];

// Anti-Fraud C01-C30 (Specific + Expanded)
const fraudLearningItems = [
    { id: 'C01', title: 'Deepfake 影音詐騙識別技術', category: 'AI 趨勢', tags: '#AI辨識 #深偽技術 #防詐', desc: 'AI 生成的假影音正成為新型詐騙工具。', key: 'learn-fraud-01', ai_prompt: '請模擬 Deepfake 詐騙情境並解析識別特徵。' },
    { id: 'C02', title: '生成式 AI 在社交工程中的應用', category: 'AI 趨勢', tags: '#LLM #自動化詐騙 #安全', desc: '駭客利用 AI 快速生成逼真的釣魚信件。', key: 'learn-fraud-02' },
    { id: 'C06', title: '假冒公檢警：恐嚇心理學拆解', category: '詐騙情境', tags: '#社交工程 #話術', desc: '利用恐懼心理迫使受害者配合轉帳。', key: 'learn-fraud-06' },
    { id: 'C07', title: '虛擬貨幣：殺豬盤 (Pig Butchering)', category: '詐騙情境', tags: '#投資詐騙 #虛擬貨幣', desc: '長期培養感情再誘導投資的殘忍手法。', key: 'learn-fraud-07' },
    { id: 'C08', title: '網路購物：解除分期付款陷阱', category: '詐騙情境', tags: '#網購安全 #ATM操作', desc: 'ATM 無法解除分期付款，千騙萬騙不離轉帳。', key: 'learn-fraud-08' },
    { id: 'C09', title: '求職詐騙：海外高薪工作的背後', category: '詐騙情境', tags: '#人口販運 #工作安全', desc: '高薪包吃包住往往是人口販運的陷阱。', key: 'learn-fraud-09' },
    { id: 'C10', title: '情感詐騙：假將軍與虛擬戀人', category: '詐騙情境', tags: '#交友App #情緒操弄', desc: '從未見面的戀人借錢通常是詐騙。', key: 'learn-fraud-10' },
    // C11-C30 Expanded
    { id: 'C11', title: '簡訊釣魚 (Smishing)', category: '防詐延伸', tags: '#釣魚 #簡訊', desc: '冒充水電費或包裹通知的惡意連結。', key: 'learn-fraud-11' },
    { id: 'C12', title: '一頁式廣告詐騙', category: '防詐延伸', tags: '#網購 #劣質品', desc: '低價販售高單價商品，貨到付款後求助無門。', key: 'learn-fraud-12' },
    { id: 'C13', title: '偽造中獎通知', category: '防詐延伸', tags: '#貪念 #手續費', desc: '要求先付稅金才能領取大獎。', key: 'learn-fraud-13' },
    { id: 'C14', title: '冒名親友求助 (猜猜我是誰)', category: '防詐延伸', tags: '#語音詐騙 #借款', desc: '假冒許久未見親友急需用錢。', key: 'learn-fraud-14' },
    { id: 'C15', title: '駭客贖金攻擊 (Ransomware)', category: '防詐延伸', tags: '#勒索軟體 #比特幣', desc: '加密檔案要求支付贖金否則刪檔。', key: 'learn-fraud-15' },
    { id: 'C16', title: 'NFT 投資詐騙 (Rug Pull)', category: '防詐延伸', tags: '#Web3 #捲款', desc: '項目方突然捲款跑路，代幣價值歸零。', key: 'learn-fraud-16' },
    { id: 'C17', title: '偽造官方 App', category: '防詐延伸', tags: '#惡意程式 #側載', desc: '假冒銀行或交易所 App 竊取帳密。', key: 'learn-fraud-17' },
    { id: 'C18', title: 'Wi-Fi 側錄攻擊', category: '防詐延伸', tags: '#MITM #公共網路', desc: '公共 Wi-Fi 可能遭駭客竊聽傳輸內容。', key: 'learn-fraud-18' },
    { id: 'C19', title: 'QR Code 釣魚 (Quishing)', category: '防詐延伸', tags: '#QR Code #實體詐騙', desc: '掃描假 QR Code 導向釣魚網站。', key: 'learn-fraud-19' },
    { id: 'C20', title: '信用卡盜刷預防', category: '防詐延伸', tags: '#金融安全 #掛失', desc: '即時通知與與不明交易處理流程。', key: 'learn-fraud-20' },
    { id: 'C21', title: '假冒投資名師群組', category: '防詐延伸', tags: '#報牌 #Line群組', desc: '群組內多是暗樁，誘導跟單投資。', key: 'learn-fraud-21' },
    { id: 'C22', title: 'BEC 商務電子郵件詐騙', category: '防詐延伸', tags: '#CEO詐騙 #匯款', desc: '假冒老闆或供應商要求變更匯款帳號。', key: 'learn-fraud-22' },
    { id: 'C23', title: '假貸款真騙帳戶', category: '防詐延伸', tags: '#人頭戶 #洗錢', desc: '以代辦貸款為由騙取存摺與提款卡。', key: 'learn-fraud-23' },
    { id: 'C24', title: '點數卡援交詐騙', category: '防詐延伸', tags: '#色情詐騙 #點數', desc: '要求購買遊戲點數作為保證金。', key: 'learn-fraud-24' },
    { id: 'C25', title: '解除高級會員設定', category: '防詐延伸', tags: '#扣款 #客服', desc: '謊稱誤設付費會員，需操作網銀解除。', key: 'learn-fraud-25' },
    { id: 'C26', title: '假冒疫調詐騙', category: '防詐延伸', tags: '#個資 #衛福部', desc: '假藉疫情調查騙取身分資料。', key: 'learn-fraud-26' },
    { id: 'C27', title: '網域到期詐騙', category: '防詐延伸', tags: '#企業 #釣魚郵件', desc: '假冒註冊商寄送續費通知騙取信用卡號。', key: 'learn-fraud-27' },
    { id: 'C28', title: '運彩博弈詐騙', category: '防詐延伸', tags: '#賭博 #後台控制', desc: '宣稱有內線程式保證獲利。', key: 'learn-fraud-28' },
    { id: 'C29', title: '二手拍賣三角詐騙', category: '防詐延伸', tags: '#第三方詐騙 #網拍', desc: '在買賣雙方間無本套利。', key: 'learn-fraud-29' },
    { id: 'C30', title: '假租屋詐騙', category: '防詐延伸', tags: '#訂金 #看房', desc: '先付訂金才能看房的典型騙局。', key: 'learn-fraud-30' }
];

// Privacy C31-C50 (Specific + Expanded)
const privacyLearningItems = [
    { id: 'C03', title: '零信任架構 (Zero Trust) 入門', category: '數位工具', tags: '#企業資安 #存取控制', desc: '永不信任，持續驗證的核心概念。', key: 'learn-priv-03' },
    { id: 'C04', title: '密碼管理員：從混亂到有序', category: '數位工具', tags: '#Bitwarden #密碼學', desc: '使用密碼管理員生成並記憶強密碼。', key: 'learn-priv-04' },
    { id: 'C05', title: '數位遺產繼承設定', category: '生活安全', tags: '#數位遺產 #隱私', desc: '規劃 Google/Apple 帳號的在身後如何處理。', key: 'learn-priv-05', ai_prompt: '如何設定 Google 閒置帳號管理員？' },
    { id: 'C31', title: '隱私權政策速讀法', category: '個資治理', tags: '#法律權利 #個資法', desc: '如何在萬言書中抓出出賣個資的條款。', key: 'learn-priv-31' },
    { id: 'C32', title: '搜尋引擎去識別化', category: '個資治理', tags: '#RightToBeForgotten', desc: '向 Google 申請移除含有個人個資的搜尋結果。', key: 'learn-priv-32' },
    { id: 'C33', title: '暗網監控 (Dark Web Monitor)', category: '個資治理', tags: '#DarkWeb #數據外洩', desc: '檢查你的 Email 是否已在駭客論壇流通販賣。', key: 'learn-priv-33' },
    { id: 'C34', title: '雙重驗證 (2FA) 實戰', category: '個資治理', tags: '#帳號安全 #OTP', desc: '為什麼 App 驗證器比 SMS 簡訊更安全？', key: 'learn-priv-34' },
    { id: 'C35', title: '瀏覽器指紋 (Browser Fingerprinting)', category: '個資治理', tags: '#追蹤技術 #隱私防禦', desc: '無痕模式也擋不住的追蹤技術原理。', key: 'learn-priv-35' },
    // C36-C50 Expanded
    { id: 'C36', title: '公用電腦安全清除', category: '資安延伸', tags: '#瀏覽紀錄 #登出', desc: '在圖書館或網咖使用後的必要清理步驟。', key: 'learn-priv-36' },
    { id: 'C37', title: 'IoT 攝影機安全強化', category: '資安延伸', tags: '#監控 #預設密碼', desc: '防止家中攝影機變成全球直播現場。', key: 'learn-priv-37' },
    { id: 'C38', title: '雲端備份與加密', category: '資安延伸', tags: '#Cryptomator #雲端', desc: '上傳私密檔案前先進行端對端加密。', key: 'learn-priv-38' },
    { id: 'C39', title: '實體金鑰 (YubiKey) 應用', category: '資安延伸', tags: '#FIDO #硬體安全', desc: '物理等級的最高帳號防護。', key: 'learn-priv-39' },
    { id: 'C40', title: '硬碟報廢銷毀流程', category: '資安延伸', tags: '#物理破壞 #消磁', desc: '格式化無法徹底刪除資料，你需要實體銷毀。', key: 'learn-priv-40' },
    { id: 'C41', title: 'VPN 工作原理與選擇', category: '資安延伸', tags: '#隱私 #加密隧道', desc: 'VPN 如何隱藏 IP 與保護傳輸數據。', key: 'learn-priv-41' },
    { id: 'C42', title: 'MAC 地址隨機化', category: '資安延伸', tags: '#Wi-Fi #追蹤', desc: '防止商場 Wi-Fi 追蹤你的移動路徑。', key: 'learn-priv-42' },
    { id: 'C43', title: 'Exif Metadata 清除', category: '資安延伸', tags: '#照片 #GPS', desc: '分享照片前移除位置與設備資訊。', key: 'learn-priv-43' },
    { id: 'C44', title: '社交媒體隱私健檢', category: '資安延伸', tags: '#FB #IG', desc: '限制貼文公開範圍防止肉搜。', key: 'learn-priv-44' },
    { id: 'C45', title: 'Email 追蹤像素防堵', category: '資安延伸', tags: '#隱私權 #行銷追蹤', desc: '防止寄件者知道你何時打開信件。', key: 'learn-priv-45' },
    { id: 'C46', title: 'DNS over HTTPS (DoH)', category: '資安延伸', tags: '#加密 #ISP監控', desc: '防止網路服務商窺探你的瀏覽網域。', key: 'learn-priv-46' },
    { id: 'C47', title: 'USB 隨身碟病毒防護', category: '資安延伸', tags: '#Autorun #惡意軟體', desc: '關閉自動播放防止隨身碟病毒感染。', key: 'learn-priv-47' },
    { id: 'C48', title: '智慧音箱錄音隱私', category: '資安延伸', tags: '#Alexa #Siri', desc: '管理語音助理的錄音留存設定。', key: 'learn-priv-48' },
    { id: 'C49', title: '剪貼簿存取警告', category: '資安延伸', tags: '#iOS #隱私權', desc: '防止 App 偷偷讀取你的複製內容。', key: 'learn-priv-49' },
    { id: 'C50', title: '車聯網數據隱私', category: '資安延伸', tags: '#特斯拉 #駕駛行為', desc: '現代汽車收集了多少你的駕駛數據？', key: 'learn-priv-50' }
];

// Deprecated arrays (mapped for compatibility if code uses them, else replaced above logic)
// Mapping generic solutions to filtered subsets if needed, but for renderScrollers we use specific arrays.
// Deprecated arrays (mapped for compatibility if code uses them, else replaced above logic)
// Mapping generic solutions to filtered subsets if needed, but for renderScrollers we use specific arrays.
// Note: original 'solutions', 'antiFraudSolutions', 'privacySolutions' are declared at top of file. 
// We will not redeclare them here to avoid syntax errors. 
// Instead, we ensure the render function uses the new 'fraudLearningItems' etc.



const learningItems = [];

// --- Scroller Rendering ---

function renderScrollers() {
    const solEl = document.getElementById('solutions-list');
    const toolEl = document.getElementById('toolbox-list');
    const fraudEl = document.getElementById('fraud-solutions-list');
    const privacyEl = document.getElementById('privacy-solutions-list');

    // NEW Learning Centers
    const fraudLearnEl = document.getElementById('fraud-learning-list');
    const privacyLearnEl = document.getElementById('privacy-learning-list');

    const renderCard = (item, type, btnText, btnClass) => `
        <div class="scroller-item" data-key="${item.key}" data-id="${item.id || ''}">
            <div class="scroller-title">
                ${type === 'tool' ? '⚙️' : (type === 'fraud' ? '🚫' : (type === 'privacy' ? '🔒' : (type.includes('learn') ? '🎓' : '💡')))} 
                ${item.title}
            </div>
            ${item.tags ? `<div style="font-size:0.7rem; color:var(--accent); margin-bottom:0.5rem;">${item.tags}</div>` : ''}
            <p style="font-size:0.9rem; color:var(--muted); height: 40px; overflow: hidden;">${item.desc.substring(0, 40)}...</p>
            <button class="btn ${btnClass} solution-feature-btn" 
                data-key="${item.key}" 
                data-id="${item.id || ''}"
                data-type="${type}"
                style="width:100%; margin-top:0.75rem;">${btnText}</button>
        </div>
    `;

    // Note: fraudEl/privacyEl are the old "solutions" spots. user wants C01-C50 in "Learning Centers".
    // I will map fraudLearningItems to the new fraudLearnEl

    if (toolEl) toolEl.innerHTML = toolbox.map(item => renderCard(item, 'tool', '啟動功能', 'btn-secondary')).join('');

    // For the original solution lists, we might keep them empty or map a subset if needed. 
    // But importantly, the new Learning Centers:
    if (fraudLearnEl) fraudLearnEl.innerHTML = fraudLearningItems.map(item => renderCard(item, 'learn-fraud', '進入課程', 'btn-warn')).join('');
    if (privacyLearnEl) privacyLearnEl.innerHTML = privacyLearningItems.map(item => renderCard(item, 'learn-priv', '閱讀課程', 'btn-ok')).join('');

    bindEvents();
}

function bindEvents() {
    document.querySelectorAll('.solution-feature-btn').forEach(btn => {
        btn.addEventListener('click', async () => {
            const key = btn.getAttribute('data-key');
            const id = btn.getAttribute('data-id');
            const type = btn.getAttribute('data-type');

            // Find data item
            let item = toolbox.find(i => i.key === key) ||
                fraudLearningItems.find(i => i.key === key) ||
                privacyLearningItems.find(i => i.key === key);

            if (!item) return;

            // AI Simulation Logic
            if (type.includes('learn')) {
                // Show AI Loading State
                showModal(`AI 分析中...`, `<div style="text-align:center; padding:2rem;"><span style="font-size:2rem; animation: pulse 1s infinite;">🤖</span><p>正在為您生成「${item.title}」的專屬教材...</p></div>`);

                await new Promise(r => setTimeout(r, 1500)); // Fake API delay

                // Generate Content
                let content = `
                    <div style="background:var(--card-bg); padding:1rem; border-radius:8px; margin-bottom:1rem;">
                        <h3 style="color:var(--accent); margin-bottom:0.5rem;">${item.id} | ${item.category}</h3>
                        <p>${item.desc}</p>
                        ${item.tags ? `<div style="color:var(--muted); font-size:0.8rem; margin-top:0.5rem;">Tags: ${item.tags}</div>` : ''}
                    </div>
                `;

                if (item.ai_prompt || item.category === '詐騙情境') {
                    // Scenario Simulation
                    content += `
                        <div style="border-left: 3px solid var(--danger); padding-left:1rem; margin:1rem 0;">
                            <h4>🕵️‍♂️ AI 情境模擬</h4>
                            <p><strong>情境：</strong>您收到一則陌生訊息...</p>
                            <p><em>「嘿，好久不見！聽說你最近在投資，我這邊有個內部消息...」</em></p>
                            <button class="btn btn-sm btn-danger" onclick="alert('正確！這是常見的殺豬盤起手式！')">這是詐騙！</button>
                        </div>
                    `;
                } else if (item.category === '個資治理' || item.category === '生活安全') {
                    // Privacy Checklist
                    const checklistId = `check_${item.id}`;
                    const savedState = localStorage.getItem(checklistId) === 'true';
                    content += `
                        <div style="border-left: 3px solid var(--ok); padding-left:1rem; margin:1rem 0;">
                            <h4>✅ 安全檢查清單</h4>
                            <label style="display:flex; align-items:center; gap:0.5rem; cursor:pointer;">
                                <input type="checkbox" id="chk_${item.id}" ${savedState ? 'checked' : ''} onchange="localStorage.setItem('${checklistId}', this.checked)">
                                <span>我已完成此項目的安全設定</span>
                            </label>
                        </div>
                    `;
                }

                showModal(`${item.title}`, content);

            } else if (type === 'tool') {
                // Tool Detail
                showModal(`${item.title} (Tool ${item.id})`, `
                    <p><strong>功能：</strong>${item.desc}</p>
                    <div style="margin-top:1rem; padding:0.5rem; background:rgba(255, 209, 102, 0.1); border:1px solid var(--warn); border-radius:4px;">
                        <strong>⚠️ Trade-off (取捨)：</strong>
                        <p>${item.trade_off}</p>
                    </div>
                `);

            } else {
                showModal(`詳細內容：${key}`, `<p>${item.desc}</p>`);
            }
        });
    });
}

// --- Quiz Engine ---

let currentQuestionIndex = -1;
let score = 0;
let incorrectCount = 0;
let activeQuiz = [];
let quizPieChartInstance;

const ALL_TOPICS = TOPIC_DEFS_STR.split('|').map(s => {
    const [t, d] = s.split(':');
    return { term: t, definition: d };
});

const quizData = ALL_TOPICS.map(item => {
    const distractors = ALL_TOPICS
        .filter(t => t.term !== item.term)
        .sort(() => Math.random() - 0.5)
        .slice(0, 3)
        .map(t => t.definition);
    return {
        question: `何謂「${item.term}」？`,
        answer: item.definition,
        options: [item.definition, ...distractors]
    };
});

function initQuiz() {
    activeQuiz = quizData.sort(() => Math.random() - 0.5).slice(0, 10);
    currentQuestionIndex = 0;
    score = 0;
    incorrectCount = 0;
    loadQuestion();
    initQuizPieChart();
}

function loadQuestion() {
    const qEl = document.getElementById('question-text');
    const optEl = document.getElementById('options-container');
    const nextBtn = document.getElementById('next-btn');
    if (nextBtn) nextBtn.style.display = 'none';

    if (!qEl || !optEl) return;

    if (currentQuestionIndex >= activeQuiz.length) {
        showFinalScore();
        return;
    }

    const q = activeQuiz[currentQuestionIndex];
    qEl.textContent = `(${currentQuestionIndex + 1}/${activeQuiz.length}) ${q.question}`;
    optEl.innerHTML = '';

    q.options.sort(() => Math.random() - 0.5).forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'quiz-option btn';
        btn.textContent = opt;
        btn.onclick = () => checkAnswer(btn, q.answer);
        optEl.appendChild(btn);
    });
}

function checkAnswer(btn, correct) {
    const options = document.querySelectorAll('.quiz-option');
    options.forEach(o => o.disabled = true);

    if (btn.textContent === correct) {
        btn.classList.add('correct');
        score++;
        if (typeof NOTIFICATION_MANAGER !== 'undefined' && Math.random() > 0.8) {
            NOTIFICATION_MANAGER.show('正確！您的資安知識非常紮實。', 'success');
        }
    } else {
        btn.classList.add('incorrect');
        incorrectCount++;
        options.forEach(o => { if (o.textContent === correct) o.classList.add('correct'); });
    }

    updateQuizPieChart();
    document.getElementById('next-btn').style.display = 'block';

    const scoreDisplay = document.getElementById('score-display');
    if (scoreDisplay) scoreDisplay.textContent = `得分：${score} / ${activeQuiz.length}`;
}

function showFinalScore() {
    const qEl = document.getElementById('question-text');
    const resEl = document.getElementById('result-message');
    if (qEl) qEl.textContent = '🛡️ 測驗結束！';
    if (resEl) resEl.innerHTML = `
        <div style="text-align:center; padding: 1rem;">
            <div style="font-size: 3rem;">${score >= 8 ? '🎖️' : (score >= 5 ? '🥉' : '🛡️')}</div>
            <h3 style="margin: 1rem 0;">您的最終得分：${score} / ${activeQuiz.length}</h3>
            <p style="color:var(--muted)">${score >= 8 ? '優異！您已具備專家級的資安意識。' : '持續學習，讓防禦更加滴水不漏。'}</p>
        </div>
    `;
    saveToLeaderboard(score);
    document.getElementById('restart-btn').style.display = 'block';
    document.getElementById('next-btn').style.display = 'none';
}

function saveToLeaderboard(finalScore) {
    let board = JSON.parse(localStorage.getItem('quiz_leaderboard') || '[]');
    board.push({ date: new Date().toLocaleDateString(), score: `${finalScore}/${activeQuiz.length}`, raw: finalScore });
    board.sort((a, b) => b.raw - a.raw);
    localStorage.setItem('quiz_leaderboard', JSON.stringify(board.slice(0, 10)));
    renderLeaderboard();
}

function renderLeaderboard() {
    const container = document.getElementById('quiz-leaderboard-body');
    if (!container) return;
    const board = JSON.parse(localStorage.getItem('quiz_leaderboard') || '[]');
    container.innerHTML = board.length ? board.map((item, idx) => `
        <tr style="border-bottom: 1px solid var(--glass);">
            <td style="padding:0.75rem 0.5rem;">${idx + 1}</td>
            <td style="padding:0.75rem 0.5rem;">${item.date}</td>
            <td style="padding:0.75rem 0.5rem; text-align:right; font-weight:bold; color:var(--accent);">${item.score}</td>
        </tr>
    `).join('') : '<tr><td colspan="3" style="text-align:center; padding:1.5rem; color:var(--muted);">尚未有測驗紀錄</td></tr>';
}

// Ensure these are globally accessible for inline onclicks (though better to bind in JS)
window.checkAnswer = checkAnswer;
window.initQuiz = initQuiz;
window.renderLeaderboard = renderLeaderboard;

// --- Event Listeners for Quiz Controls ---
document.getElementById('next-btn')?.addEventListener('click', () => {
    currentQuestionIndex++;
    loadQuestion();
});

document.getElementById('restart-btn')?.addEventListener('click', () => {
    initQuiz();
    document.getElementById('result-message').innerHTML = '';
    document.getElementById('restart-btn').style.display = 'none';
});

document.getElementById('read-question-btn')?.addEventListener('click', () => {
    const q = activeQuiz[currentQuestionIndex];
    if (q) textToSpeech(q.question);
});

document.getElementById('clear-leaderboard-btn')?.addEventListener('click', () => {
    if (confirm('確定要清除所有測驗紀錄嗎？')) {
        localStorage.removeItem('quiz_leaderboard');
        renderLeaderboard();
    }
});

// --- Quiz Pie Chart (Visual part of learning) ---

function initQuizPieChart() {
    const ctx = document.getElementById('quizPieChart');
    if (!ctx || typeof Chart === 'undefined') return;
    if (quizPieChartInstance) quizPieChartInstance.destroy();
    quizPieChartInstance = new Chart(ctx.getContext('2d'), {
        type: 'doughnut',
        data: {
            labels: ['正確', '錯誤', '未答'],
            datasets: [{
                data: [score, incorrectCount, activeQuiz.length - (score + incorrectCount)],
                backgroundColor: ['#06d6a0', '#ff6b6b', '#8892b055']
            }]
        },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }
    });
}

function updateQuizPieChart() {
    if (quizPieChartInstance) {
        quizPieChartInstance.data.datasets[0].data = [score, incorrectCount, activeQuiz.length - (score + incorrectCount)];
        quizPieChartInstance.update();
    }
}

// --- TTS Functions ---

async function textToSpeech(text) {
    if (window.speechSynthesis) {
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'zh-TW';
        speechSynthesis.speak(utter);
    }
}

// --- Phishing Challenge ---

function initPhishingChallenge() {
    const btn = document.getElementById('phishing-game-start');
    const container = document.getElementById('phishing-challenge-container');
    if (!btn || !container) return;
    btn.addEventListener('click', () => {
        container.innerHTML = `
            <div class="card">
                <p><b>發件人:</b> support@verify-bank.com</p>
                <p><b>主旨:</b> 您的帳戶已被鎖定，請立即點擊連結解鎖。</p>
                <button class="btn btn-danger" onclick="alert('這是釣魚郵件！')">這是釣魚嗎？</button>
            </div>
        `;
    });
}

// --- Responsibility Lab ---

function initResponsibilityLab() {
    const btn = document.getElementById('responsibility-check-btn');
    if (btn) btn.addEventListener('click', () => alert("雲端安全責任：客戶負責資料，供應商負責基礎設施。"));
}
