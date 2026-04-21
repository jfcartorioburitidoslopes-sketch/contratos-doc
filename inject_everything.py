import sys

file_path = r'C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\index.html'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. CSS
css_to_add = """
/* --- RESIZER --- */
.resizer { width: 6px; height: 100%; position: absolute; right: -3px; top: 0; cursor: col-resize; z-index: 101; transition: background 0.2s; }
.resizer:hover, .resizer.dragging { background: var(--gold); box-shadow: 0 0 10px var(--gold); }

/* --- LOGIN PARTICLES & SHAKE --- */
#particles-js { position: absolute; inset: 0; z-index: -1; overflow: hidden; }
@keyframes shakeAuth { 0%, 100% { transform: translateX(0); } 25% { transform: translateX(-10px); } 75% { transform: translateX(10px); } }
.shake { animation: shakeAuth 0.3s ease-in-out; border-color: var(--red) !important; box-shadow: 0 0 30px rgba(239,68,68,0.4) !important; }

/* --- CHATBOT FLUTUANTE --- */
.chat-btn { position: fixed; bottom: 30px; right: 30px; width: 60px; height: 60px; background: linear-gradient(135deg, var(--gold), var(--gold2)); border-radius: 50%; box-shadow: 0 10px 25px rgba(212,175,55,0.4); display: flex; align-items: center; justify-content: center; font-size: 28px; cursor: pointer; z-index: 9000; transition: transform 0.3s; border: none; }
.chat-btn:hover { transform: scale(1.1) rotate(10deg); }
.chat-panel { position: fixed; bottom: 100px; right: 30px; width: 360px; height: 500px; background: rgba(11, 15, 25, 0.95); backdrop-filter: blur(20px); border: 1px solid var(--gold); border-radius: var(--rlg); box-shadow: 0 20px 50px rgba(0,0,0,0.7); z-index: 9000; display: flex; flex-direction: column; opacity: 0; pointer-events: none; transform: translateY(20px); transition: all 0.3s cubic-bezier(0.16,1,0.3,1); }
.chat-panel.open { opacity: 1; pointer-events: auto; transform: translateY(0); }
.chat-hd { padding: 18px 20px; background: linear-gradient(90deg, rgba(212,175,55,0.1), transparent); border-bottom: 1px solid var(--bdr); color: var(--gold); font-weight: 700; border-radius: var(--rlg) var(--rlg) 0 0; display: flex; justify-content: space-between; align-items: center; }
.chat-bd { flex: 1; padding: 20px; overflow-y: auto; color: var(--tx2); font-size: 13.5px; display: flex; flex-direction: column; gap: 12px; }
.chat-in { padding: 15px; border-top: 1px solid var(--bdr); display: flex; gap: 10px; background: rgba(0,0,0,0.2); border-radius: 0 0 var(--rlg) var(--rlg); }
.chat-in input { flex: 1; background: var(--bg2); border: 1px solid var(--bdr2); color: var(--tx); padding: 12px 15px; border-radius: 20px; outline: none; }
.chat-in input:focus { border-color: var(--gold); }
.chat-in button { background: var(--gold); color: #000; border: none; width: 40px; height: 40px; border-radius: 50%; font-weight: bold; cursor: pointer; display: flex; align-items: center; justify-content: center; }
.msg-bot { background: rgba(212,175,55,0.08); border-left: 3px solid var(--gold); padding: 12px 15px; border-radius: 8px 8px 8px 0; align-self: flex-start; max-width: 85%; line-height: 1.5; }
.msg-user { background: rgba(255,255,255,0.05); padding: 12px 15px; border-radius: 8px 8px 0 8px; align-self: flex-end; max-width: 85%; color: var(--tx); }
"""
content = content.replace('</style>\n</head>', css_to_add + '\n</style>\n</head>')

# 2. HTML Login Particles
content = content.replace('<div id="s-auth">\n<div class="auth-box">', '<div id="s-auth">\n<div id="particles-js"></div>\n<div class="auth-box">')

# 3. Content Editable on doc-wrap
content = content.replace('id="cont-doc" class="doc-wrap">', 'id="cont-doc" class="doc-wrap" contenteditable="true" spellcheck="false" title="Clique para editar diretamente!">')

# 4. Chatbot HTML
chat_html = """
<button class="chat-btn" onclick="document.getElementById('chatPanel').classList.toggle('open')">🤖</button>
<div class="chat-panel" id="chatPanel">
  <div class="chat-hd">
    <span>IA Jurídica</span>
    <span style="cursor:pointer" onclick="document.getElementById('chatPanel').classList.remove('open')">✕</span>
  </div>
  <div class="chat-bd" id="chatBd">
    <div class="msg-bot">Olá! Sou o assistente de IA do ContratosDoc. Me peça para sugerir uma cláusula, revisar o texto ou tirar dúvidas sobre o sistema. 🪄</div>
  </div>
  <div class="chat-in">
    <input type="text" id="chatInp" placeholder="Digite seu pedido..." onkeydown="if(event.key==='Enter') window.sendChat()">
    <button onclick="window.sendChat()">➤</button>
  </div>
</div>
"""
content = content.replace('</body>', chat_html + '\n</body>')

# 5. JS
js_to_add = """
// --- EFEITOS CINEMATOGRAFICOS LOGIN ---
function initParticles() {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const pjs = document.getElementById('particles-js');
  if(!pjs) return;
  pjs.appendChild(canvas);
  let w = canvas.width = window.innerWidth, h = canvas.height = window.innerHeight;
  window.addEventListener('resize', () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; });
  let particles = Array(60).fill().map(() => ({x: Math.random()*w, y: Math.random()*h, vx: (Math.random()-0.5)*0.5, vy: (Math.random()-0.5)*0.5, r: Math.random()*2 + 0.5}));
  function draw() {
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = 'rgba(212,175,55,0.6)';
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if(p.x<0||p.x>w) p.vx*=-1; if(p.y<0||p.y>h) p.vy*=-1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
}
setTimeout(initParticles, 100);

// SHAKE ON ERROR
const obs = new MutationObserver((mutations) => {
  mutations.forEach((mut) => {
    if(mut.target.classList.contains('aerr') && mut.target.style.display !== 'none') {
      const box = document.querySelector('.auth-box');
      if(box) {
        box.classList.remove('shake');
        void box.offsetWidth;
        box.classList.add('shake');
      }
    }
  });
});
if(document.getElementById('l-err')) obs.observe(document.getElementById('l-err'), { attributes: true });

// --- RESIZER DA SIDEBAR ---
const sbe = document.getElementById('sb');
const resizer = document.createElement('div');
resizer.className = 'resizer';
if(sbe) sbe.appendChild(resizer);
let isResizing = false;
resizer.addEventListener('mousedown', (e) => { isResizing = true; resizer.classList.add('dragging'); document.body.style.cursor='col-resize'; });
document.addEventListener('mousemove', (e) => {
  if(!isResizing) return;
  let newW = e.clientX;
  if(newW > 200 && newW < 600) {
    sbe.style.width = newW + 'px';
    const mainEl = document.querySelector('.main');
    if(mainEl && !document.body.classList.contains('sb-closed')) mainEl.style.marginLeft = newW + 'px';
  }
});
document.addEventListener('mouseup', () => { isResizing = false; resizer.classList.remove('dragging'); document.body.style.cursor='default'; });

// --- CHATBOT ---
window.sendChat = function() {
  let inp = document.getElementById('chatInp');
  let val = inp.value.trim();
  if(!val) return;
  let bd = document.getElementById('chatBd');
  bd.innerHTML += `<div class="msg-user">${val}</div>`;
  inp.value = '';
  bd.scrollTop = bd.scrollHeight;
  
  setTimeout(() => {
    let resposta = "Entendido! Sou um assistente virtual em fase de treinamento. Em breve serei capaz de injetar essa solicitação diretamente no seu documento! 🚀";
    if(val.toLowerCase().includes('multa')) resposta = "Ótima ideia. Eu posso redigir uma cláusula de 'Multa Penal de 10% cumulada com juros de mora de 1% ao mês'. Fica excelente!";
    if(val.toLowerCase().includes('lgpd')) resposta = "A LGPD é crucial. Sugiro a cláusula padrão nº 4 do seu sistema para máxima proteção dos dados do cliente.";
    bd.innerHTML += `<div class="msg-bot">${resposta}</div>`;
    bd.scrollTop = bd.scrollHeight;
  }, 1200);
}

// ALERTA DE EDIÇÃO DIRETA
const docCont = document.getElementById('cont-doc');
if(docCont) {
  docCont.addEventListener('focus', function() {
    if(!window.warnedEdit) {
      toast('Modo WYSIWYG: Você pode editar o texto livremente! (Mas cuidado ao preencher os campos laterais para não sobrescrever as edições).', true);
      window.warnedEdit = true;
    }
  });
}
"""
content = content.replace('window.toggleSidebar = function() {', js_to_add + '\n\nwindow.toggleSidebar = function() {')

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)
print('Tudo Injetado!')
