function handleScroll() {
    // 安全防禦：如果 document.body 尚未準備好，提早退出，避免出錯中斷
    if (!document.body) return;
    
    var winScroll = document.body.scrollTop || document.documentElement.scrollTop;
    var height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    if(height <= 0) height = 1; // 避免短頁面算錯
    
    var rawRatio = (winScroll / height) * 1.15;
    var scrolledRatio = Math.min(rawRatio, 1); 
    
    document.documentElement.style.setProperty('--darkness', scrolledRatio);
    
    var myBar = document.getElementById("myBar");
    if (myBar) {
        myBar.style.width = ((winScroll / height) * 100) + "%";
    }
    
    if (scrolledRatio > 0.5) {
        document.body.classList.add('dark-phase');
    } else {
        document.body.classList.remove('dark-phase');
    }
}

window.addEventListener('scroll', handleScroll);

// 🚀 現代高效的 IntersectionObserver 元素進入視角觀測器，完美解決 iframe 嵌入與不同解析度下的空白問題
function initReveal() {
    var reveals = document.querySelectorAll("section");
    
    // 無論如何，第一屏的 Section 必須第一時間直接顯示，防止使用者開場看到空白
    if (reveals.length > 0) {
        reveals[0].classList.add("active");
    }
    
    if ('IntersectionObserver' in window) {
        var observerOptions = {
            root: null, // 以視窗為基礎
            rootMargin: "0px 0px -40px 0px", // 只要進入視口邊緣 40px 就提早觸發
            threshold: 0.02 // 2% 的面積進來就算
        };
        
        var observer = new IntersectionObserver(function(entries, obs) {
            entries.forEach(function(entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add("active");
                    obs.unobserve(entry.target); // 觸發一次後解除監聽，保持效能
                }
            });
        }, observerOptions);
        
        reveals.forEach(function(sec) {
            observer.observe(sec);
        });
    } else {
        // 舊瀏覽器相容性：傳統事件觸發
        window.addEventListener('scroll', reveal);
        reveal();
    }
}

function reveal() {
    var reveals = document.querySelectorAll("section");
    for (var i = 0; i < reveals.length; i++) {
        var windowHeight = window.innerHeight;
        var elementTop = reveals[i].getBoundingClientRect().top;
        if (elementTop < windowHeight - 80) {
            reveals[i].classList.add("active");
        }
    }
}

// 彙整安全初始化方法
function safeInit() {
    handleScroll();
    initReveal();
}

// 頁面加載完成後自動初始化
document.addEventListener('DOMContentLoaded', safeInit);
window.addEventListener('load', safeInit);
window.addEventListener('resize', handleScroll);

// 萬一 DOMContentLoaded 已經觸發過（如 SPA 載入或快取），直接執行
if (document.readyState === 'interactive' || document.readyState === 'complete') {
    safeInit();
}


function calculateScore() {
    const selects = document.querySelectorAll('.q-score');
    let total = 0;
    selects.forEach(select => { total += parseInt(select.value); });
    
    const resultElement = document.getElementById('quizResult');
    resultElement.style.display = 'block';
    
    if(total > 18) {
        resultElement.innerHTML = `🔥 總分 ${total} 分！<br>你可能快要陷入社群成癮了，系統即將帶你去看看反制解方！`;
        resultElement.style.border = "1px solid red";
        setTimeout(() => {
            // 跳轉到結果頁面
            window.location.href = 'result.html';
        }, 2500);
    } else {
        resultElement.innerHTML = `✨ 總分 ${total} 分。<br>目前狀況控制得不錯，繼續保持對網路使用的覺察喔！`;
        resultElement.style.border = "1px solid green";
    }
}

function toggleCheckStyle(checkbox) {
    const label = checkbox.parentElement;
    if (checkbox.checked) {
        label.classList.add('checked-style');
    } else {
        label.classList.remove('checked-style');
    }
}

function countChecked() {
    const checkboxes = document.querySelectorAll('.daily-check:checked');
    const count = checkboxes.length;
    if(count === 0) {
        alert("太神了！你完全不受影響，時間管理大師是你？");
    } else if(count <= 2) {
        alert(`中了 ${count} 個。稍微有點中招，但還在正常範圍啦！`);
    } else {
        alert(`中了 ${count} 個！看來我們都是被手機綁架的大學生，點擊上方選單去「影音成果與解方」看看吧！`);
    }
}

// ==========================================
// 🧠 靜息態腦波 (EEG) 生理狀態模擬引擎
// ==========================================
let eegState = 'normal'; // 'normal' | 'addict'
let eegAnimId = null;
let wavePhase = 0;

function initEegSimulator() {
    const canvas = document.getElementById('eegCanvas');
    if (!canvas) return; // 不在 theory.html 頁面則退出
    
    const ctx = canvas.getContext('2d');
    
    let cssWidth = 0;
    let cssHeight = 0;
    
    // 自適應高清屏
    function resize() {
        const dpr = window.devicePixelRatio || 1;
        const rect = canvas.getBoundingClientRect();
        cssWidth = rect.width;
        cssHeight = rect.height;
        canvas.width = rect.width * dpr;
        canvas.height = rect.height * dpr;
        ctx.scale(dpr, dpr);
    }
    
    resize();
    window.addEventListener('resize', resize);
    
    function drawWaveTrack(yCenter, label, deltaPhaseShift, gammaPhaseShift, syncFactor) {
        const width = cssWidth;
        const height = cssHeight;
        const trackHeight = 110; 
        
        // 繪製背景軌道格線 (顯著增強格線可見度至 0.08，讓使用者看得很清楚)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.lineWidth = 1;
        for (let i = 0; i < width; i += 40) {
            ctx.beginPath();
            ctx.moveTo(i, yCenter - trackHeight/2);
            ctx.lineTo(i, yCenter + trackHeight/2);
            ctx.stroke();
        }
        
        // 基準中線 (偏亮，以 16% Opacity 呈現)
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.beginPath();
        ctx.moveTo(0, yCenter);
        ctx.lineTo(width, yCenter);
        ctx.stroke();
        
        // 標籤背景與文字 (增強到 0.85，字體加粗，顯著提高清晰度)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.font = 'bold 14px "Noto Sans TC", "Inter", sans-serif';
        ctx.fillText(label, 15, yCenter - 44);
        
        // 儲存波形點以便後續繪製同步連結線
        const points = [];
        
        // 繪製波形
        ctx.lineWidth = 1.8;
        
        // 1. Delta 波 (慢波, 呈現明亮亮藍色，增強不透明度至 0.75，大幅度看清細節)
        ctx.strokeStyle = 'rgba(0, 150, 255, 0.75)';
        ctx.beginPath();
        for (let x = 0; x < width; x++) {
            // Delta 頻率為 0.012, 振幅 16
            const angle = (x * 0.012) + (wavePhase * 0.035) + deltaPhaseShift;
            const y = yCenter + Math.sin(angle) * 16;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            points.push({ x, deltaY: y });
        }
        ctx.stroke();
        
        // 2. Gamma 波 (快波, 呈現強對比紅色，增強不透明度至 0.8，大幅看清高頻波)
        ctx.strokeStyle = 'rgba(255, 69, 58, 0.8)';
        ctx.beginPath();
        for (let x = 0; x < width; x++) {
            // Gamma 頻率為 0.16, 振幅為 4
            // 高頻噪聲隨機跳動感
            const noise = Math.sin(x * 0.3 + wavePhase * 0.6) * 1.5;
            const angle = (x * 0.16) + (wavePhase * 0.28) + gammaPhaseShift;
            const y = yCenter + Math.sin(angle) * 4 + noise;
            if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            points[x].gammaY = y;
        }
        ctx.stroke();
        
        // 3. 綜合疊加腦波 (EEG Raw, 呈現亮白高光線條，增加粗度至 2.5 並且增強螢光發光感)
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2.5;
        ctx.shadowColor = eegState === 'addict' ? '#ff3b30' : '#007aff';
        ctx.shadowBlur = eegState === 'addict' ? 10 : 6;
        ctx.beginPath();
        for (let x = 0; x < width; x++) {
            const rawY = yCenter + (points[x].deltaY - yCenter) + (points[x].gammaY - yCenter);
            if (x === 0) ctx.moveTo(x, rawY); else ctx.lineTo(x, rawY);
            points[x].rawY = rawY;
        }
        ctx.stroke();
        
        // 重設陰影避免影響其他繪圖
        ctx.shadowBlur = 0;
        
        return points;
    }
    
    function animate() {
        wavePhase += 1.2;
        const width = cssWidth;
        const height = cssHeight;
        
        ctx.clearRect(0, 0, width, height);
        
        // 繪製深色網格背景
        ctx.fillStyle = '#07040d';
        ctx.fillRect(0, 0, width, height);
        
        // 根據狀態設定同步因子與相位偏移
        let deltaShiftB = 0;
        let gammaShiftB = 0;
        
        if (eegState === 'normal') {
            // 正常狀態下，腦區 A 與 B 相位完全隨機、無耦合關係
            deltaShiftB = Math.sin(wavePhase * 0.003) * 5 + 2.5; 
            gammaShiftB = Math.cos(wavePhase * 0.009) * 8 + 4;
        } else {
            // 成癮狀態下，腦區 A 與 B 異常高度同步 (同相、同頻爆發)
            deltaShiftB = 0; // 相對相位差為 0
            gammaShiftB = 0;
        }
        
        // 繪製 腦區 A (PFC) - 在 320px 高度下，合理中心位置 90px
        const trackAPoints = drawWaveTrack(90, '腦區 A: 前額葉皮質 (抑制控制網絡)', 0, 0);
        
        // 繪製 腦區 B (Parietal) - 在 320px 高度下，合理中心位置 230px
        const trackBPoints = drawWaveTrack(230, '腦區 B: 頂葉皮質 (突顯與獎賞通路)', deltaShiftB, gammaShiftB);
        
        // 如果處於「異常同步狀態」，實時繪製兩個腦區之間的「同步神經環路連接線」
        if (eegState === 'addict') {
            // 增強連接線的不透明度調幅，使其看得很明顯
            ctx.lineWidth = 1.2;
            // 挑選固定間隔點繪製垂直連結共振脈衝
            for (let x = 40; x < width; x += 35) {
                if (!trackAPoints[x] || !trackBPoints[x]) continue;
                const pulseIntensity = Math.sin((x * 0.08) + (wavePhase * 0.1)) * 0.5 + 0.5;
                ctx.strokeStyle = `rgba(255, 59, 48, ${0.4 * pulseIntensity})`;
                ctx.beginPath();
                ctx.moveTo(x, trackAPoints[x].rawY);
                ctx.lineTo(x, trackBPoints[x].rawY);
                ctx.stroke();
                
                // 節點光圈 (加大半徑至 3.5 並且增亮，讓神經同步放電感極為鮮明清晰)
                if (pulseIntensity > 0.6) {
                    ctx.fillStyle = '#ff6b6b';
                    ctx.beginPath();
                    ctx.arc(x, trackAPoints[x].rawY, 3.5, 0, Math.PI * 2);
                    ctx.arc(x, trackBPoints[x].rawY, 3.5, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }
        
        eegAnimId = requestAnimationFrame(animate);
    }
    
    animate();
}

function switchEegGroup(group) {
    if (eegState === group) return;
    eegState = group;
    
    // 更新按鈕樣式
    const btnNormal = document.getElementById('btn-eeg-normal');
    const btnAddict = document.getElementById('btn-eeg-addict');
    if (group === 'normal') {
        btnNormal.classList.add('active');
        btnAddict.classList.remove('active');
    } else {
        btnAddict.classList.add('active');
        btnNormal.classList.remove('active');
    }
    
    // 數據動態模擬過渡效果
    animateMetrics(group);
}

function animateMetrics(group) {
    const targets = {
        normal: {
            delta: 12,
            gamma: 18,
            control: 94,
            craving: 15,
            controlText: '良好 (94%)',
            cravingText: '安定 (15%)',
            diag: '<strong>生理分析：</strong>大腦各功能網絡高度獨立、協調，能對外界不確定的獎賞機制進行自上而下 (Top-Down) 的理性抗拒與抑制，成癮預測模型判定此狀態十分平穩。',
            controlClass: 'bg-green',
            cravingClass: 'bg-green'
        },
        addict: {
            delta: 86,
            gamma: 91,
            control: 31,
            craving: 89,
            controlText: '顯著受損 (31%)',
            cravingText: '極度亢奮 (89%)',
            diag: '<strong>生理分析：</strong>Delta 波與 Gamma 波在腦區間出現<strong>「異常高頻同步共振」</strong>！這正是國衛院研究證實的抑制控制失效之客觀神經指徵：前額葉失去對獎賞通路的抑制，形成不可控的使用渴望。',
            controlClass: 'bg-red',
            cravingClass: 'bg-red'
        }
    };
    
    const config = targets[group];
    
    // 漸變更新數值與條進度
    updateBarAndText('b-delta-sync', 'm-delta-sync', config.delta, '%');
    updateBarAndText('b-gamma-sync', 'm-gamma-sync', config.gamma, '%');
    
    // 抑制控制評估
    const bControl = document.getElementById('b-control-score');
    const mControl = document.getElementById('m-control-score');
    if (bControl) {
        bControl.style.width = config.control + '%';
        bControl.className = `metric-bar ${config.controlClass}`;
        mControl.innerText = config.controlText;
        if (group === 'addict') {
            mControl.className = 'text-red';
        } else {
            mControl.className = 'bg-green';
        }
    }
    
    // 獎賞渴望
    const bCraving = document.getElementById('b-craving-score');
    const mCraving = document.getElementById('m-craving-score');
    if (bCraving) {
        bCraving.style.width = config.craving + '%';
        bCraving.className = `metric-bar ${config.cravingClass}`;
        mCraving.innerText = config.cravingText;
        if (group === 'addict') {
            mCraving.className = 'text-red';
        } else {
            mCraving.className = 'bg-green';
        }
    }
    
    // 分析文字
    const diagnosticText = document.getElementById('diagnostic-text');
    if (diagnosticText) {
        diagnosticText.innerHTML = config.diag;
    }
}

function updateBarAndText(barId, textId, targetVal, suffix) {
    const bar = document.getElementById(barId);
    const txt = document.getElementById(textId);
    if (bar && txt) {
        bar.style.width = targetVal + '%';
        txt.innerText = targetVal + suffix;
    }
}

// 掛載到 window 物件確保多頁面 HTML onClick 可以調用
window.switchEegGroup = switchEegGroup;

// 頁面加載完成後自動初始化
document.addEventListener('DOMContentLoaded', () => {
    initEegSimulator();
});
// 兼容性二次檢查，防止 Spa 加載異步問題
setTimeout(initEegSimulator, 100);

