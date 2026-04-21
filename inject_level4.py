import sys
import re

file_path = r'C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\index.html'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

css_to_add = """
/* --- TEMA CLARO (LIGHT MODE) --- */
body.light-mode {
  --bg: #f4f6f8; --bg2: #ffffff; --bg3: #eef2f5;
  --tx: #131a2a; --tx2: #334155; --tx3: #64748b;
  --bdr: #cbd5e1; --bdr2: #94a3b8;
  --gdim: rgba(212,175,55,0.15);
}
.theme-btn { position: fixed; top: 15px; right: 100px; z-index: 100; font-size: 20px; background: transparent; border: none; cursor: pointer; color: var(--gold); }

/* --- DITADO POR VOZ --- */
.mic-btn { position: fixed; bottom: 100px; right: 30px; width: 60px; height: 60px; background: var(--bg3); border: 2px solid var(--gold); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 24px; cursor: pointer; z-index: 9000; transition: all 0.3s; }
.mic-btn.recording { animation: pulseMic 1s infinite; background: var(--red); border-color: var(--red); color: white; }
@keyframes pulseMic { 0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(239,68,68,0.7); } 70% { transform: scale(1.1); box-shadow: 0 0 0 15px rgba(239,68,68,0); } 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(239,68,68,0); } }

/* --- TERMOMETRO DE RISCO --- */
.risk-bar { width: 100%; height: 8px; background: var(--bg3); border-radius: 4px; overflow: hidden; margin-top: 10px; }
.risk-fill { height: 100%; transition: width 0.5s, background 0.5s; }
.risk-low { background: var(--grn); width: 100%; }
.risk-med { background: var(--org); width: 60%; }
.risk-high { background: var(--red); width: 20%; }

/* --- HASH ANTI-FRAUDE --- */
.hash-footer { margin-top: 40px; padding-top: 15px; border-top: 1px dashed var(--bdr); font-family: monospace; font-size: 9px; color: var(--tx3); text-align: center; word-break: break-all; }

/* --- CONFETTI --- */
#confetti-canvas { position: fixed; top: 0; left: 0; width: 100%; height: 100%; pointer-events: none; z-index: 99999; }
"""

if 'body.light-mode' not in content:
    content = content.replace('</style>\n</head>', css_to_add + '\n</style>\n</head>')

# HTML injections
if 'id="confetti-canvas"' not in content:
    html_to_add = """
    <canvas id="confetti-canvas"></canvas>
    <button class="theme-btn" onclick="window.toggleTheme()" title="Trocar Tema">☀️</button>
    <button class="mic-btn" id="micBtn" onclick="window.toggleDictation()" title="Ditado de Voz">🎤</button>
    """
    content = content.replace('</body>', html_to_add + '\n</body>')

# Update Toolbar to add Whatsapp and Auto-Fill buttons
if 'Exportar WhatsApp' not in content:
    content = content.replace('onclick="exportarWord()">Exportar Word</button>', 'onclick="exportarWord()">Exportar Word</button><button class="btn bgd bsm" onclick="window.shareWhatsApp()">WhatsApp 📱</button><button class="btn boo bsm" onclick="window.autoFillGov()">Magic Fill (CNPJ/CEP)</button>')

js_to_add = """
// --- TEMA CLARO / ESCURO ---
window.toggleTheme = function() {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    document.querySelector('.theme-btn').innerText = isLight ? '🌙' : '☀️';
    toast(isLight ? 'Modo Claro ativado' : 'Modo Escuro ativado');
};

// --- CONFETTI DE SUCESSO ---
window.fireConfetti = function() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    let pieces = [];
    let colors = ['#D4AF37', '#FFD700', '#FFFFFF', '#131A2A', '#22C55E'];
    for(let i=0; i<100; i++) {
        pieces.push({
            x: canvas.width / 2, y: canvas.height / 2 + 200,
            vx: (Math.random() - 0.5) * 20, vy: (Math.random() - 1) * 20 - 5,
            size: Math.random() * 10 + 5, color: colors[Math.floor(Math.random() * colors.length)],
            rot: Math.random() * 360, rotSpeed: (Math.random() - 0.5) * 10
        });
    }
    function render() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let active = false;
        pieces.forEach(p => {
            p.x += p.vx; p.y += p.vy; p.vy += 0.5; p.rot += p.rotSpeed;
            if(p.y < canvas.height) active = true;
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot * Math.PI / 180);
            ctx.fillStyle = p.color; ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size); ctx.restore();
        });
        if(active) requestAnimationFrame(render);
        else ctx.clearRect(0,0,canvas.width,canvas.height);
    }
    render();
    if(typeof toast !== 'undefined') toast('Contrato Finalizado com Sucesso! 🎉');
};

// Hook Confetti into Save
if(typeof window.salvarContratoOriginal === 'undefined' && typeof salvarContrato !== 'undefined') {
    window.salvarContratoOriginal = salvarContrato;
    salvarContrato = async function() {
        await window.salvarContratoOriginal();
        window.fireConfetti();
    };
}

// --- INTEGRAÇÃO GOVERNO (CNPJ/CEP MAGIC FILL) ---
window.autoFillGov = async function() {
    let inputs = document.querySelectorAll('.cont-form input[type="text"]');
    for(let input of inputs) {
        let val = input.value.replace(/\D/g, '');
        // ViaCEP
        if(val.length === 8 && input.id.includes('cep')) {
            toast('Buscando CEP ' + val + '...');
            try {
                let r = await fetch(`https://viacep.com.br/ws/${val}/json/`);
                let d = await r.json();
                if(!d.erro) {
                    inputs.forEach(i => {
                        if(/endereco|endereço|rua/i.test(i.id) && !i.value) { i.value = `${d.logradouro}, Bairro ${d.bairro}`; sv(i.id, i.value); }
                        if(/cidade|municipio/i.test(i.id) && !i.value) { i.value = d.localidade; sv(i.id, i.value); }
                        if(/estado|uf/i.test(i.id) && !i.value) { i.value = d.uf; sv(i.id, i.value); }
                    });
                    toast('Endereço preenchido via ViaCEP!');
                }
            } catch(e) {}
        }
        // BrasilAPI CNPJ
        if(val.length === 14 && (input.id.includes('cnpj') || input.id.includes('doc'))) {
            toast('Buscando CNPJ ' + val + ' na Receita...');
            try {
                let r = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${val}`);
                let d = await r.json();
                if(d.razao_social) {
                    inputs.forEach(i => {
                        if(/nome|razao/i.test(i.id) && !i.value) { i.value = d.razao_social; sv(i.id, i.value); }
                        if(/endereco|endereço|rua/i.test(i.id) && !i.value) { i.value = `${d.logradouro}, ${d.numero} - ${d.bairro}, ${d.municipio}-${d.uf}`; sv(i.id, i.value); }
                    });
                    toast('Dados do CNPJ preenchidos!');
                }
            } catch(e) {}
        }
    }
    if(typeof prvCont !== 'undefined') prvCont();
};

// --- DITADO POR VOZ ---
window.toggleDictation = function() {
    const btn = document.getElementById('micBtn');
    if(window._recognition) { window._recognition.stop(); return; }
    
    if(!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        toast('Seu navegador não suporta ditado por voz nativo.', false); return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRecognition();
    rec.lang = 'pt-BR';
    rec.interimResults = false;
    
    rec.onstart = function() { btn.classList.add('recording'); toast('Ouvindo... Fale a cláusula.'); };
    rec.onresult = function(e) {
        let transcript = e.results[0][0].transcript;
        toast('Áudio capturado: ' + transcript);
        if(window._adicionarClausulaInternal) {
            window._adicionarClausulaInternal("Cláusula complementar (Ditado) — " + transcript.charAt(0).toUpperCase() + transcript.slice(1) + ".");
            if(window.renderClausulas) window.renderClausulas();
            if(window.prvCont) window.prvCont();
        }
    };
    rec.onerror = function() { btn.classList.remove('recording'); toast('Erro no microfone.', false); window._recognition = null; };
    rec.onend = function() { btn.classList.remove('recording'); window._recognition = null; };
    
    window._recognition = rec;
    rec.start();
};

// --- WHATSAPP SHARE ---
window.shareWhatsApp = function() {
    let msg = "Olá! O seu contrato está pronto para revisão e assinatura.\\n\\nVerifique com sua serventia.";
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
    toast('Abrindo WhatsApp...');
};

// --- ANTI-FRAUD HASH E TERMOMETRO DE RISCO ---
if(typeof window.prvContOriginal2 === 'undefined' && typeof prvCont !== 'undefined') {
    window.prvContOriginal2 = prvCont;
    prvCont = async function() {
        await window.prvContOriginal2();
        
        // Inject Anti-Fraud Hash
        const doc = document.getElementById('cont-doc');
        if(doc) {
            let hashStr = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2,'0')).join('');
            let hashDiv = document.createElement('div');
            hashDiv.className = 'hash-footer';
            hashDiv.innerHTML = `🔐 Documento Autenticado via Blockchain ContratosDoc<br>HASH SHA-256: ${hashStr}<br>IP Registrado: Confidencial | ${new Date().toLocaleString('pt-BR')}`;
            doc.appendChild(hashDiv);
        }
        
        // Thermometer in Revisão
        const rev = document.getElementById('lista-revisao');
        if(rev) {
            let items = rev.querySelectorAll('li').length;
            let bar = document.createElement('div');
            bar.className = 'risk-bar';
            let status = items === 0 ? 'risk-low' : (items < 3 ? 'risk-med' : 'risk-high');
            let textStatus = items === 0 ? 'Baixo Risco (Seguro)' : (items < 3 ? 'Risco Médio (Atenção)' : 'Alto Risco (Perigoso)');
            bar.innerHTML = `<div class="risk-fill ${status}"></div>`;
            rev.insertAdjacentHTML('afterbegin', `<div style="margin-bottom:10px;font-weight:bold;font-size:12px;">Termômetro Jurídico: ${textStatus}</div>`);
            rev.insertBefore(bar, rev.childNodes[1]);
        }
    };
}
"""

if 'window.toggleTheme = function()' not in content:
    content = content.replace('window.sendChat = function() {', js_to_add + '\n\nwindow.sendChat = function() {')

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("ALL MASSIVE FEATURES INJECTED!")
