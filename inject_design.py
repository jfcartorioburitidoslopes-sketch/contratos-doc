import sys
import re

file_path = r'C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\index.html'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# CSS Injection
css_to_add = """
@import url('https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,700;1,400&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap');

/* --- CUSTOM CURSOR --- */
@media(pointer: fine) {
  body * { cursor: none !important; }
  .custom-cursor { position: fixed; top: 0; left: 0; width: 10px; height: 10px; background: var(--gold); border-radius: 50%; pointer-events: none; z-index: 999999; transition: transform 0.15s ease-out, background 0.15s ease-out, box-shadow 0.15s ease-out; box-shadow: 0 0 10px var(--gold); }
  .custom-cursor.hovering { transform: scale(3.5); background: rgba(212,175,55,0.2); border: 1px solid var(--gold); box-shadow: none; }
}

/* --- UI TIPOGRAFIA PREMIUM --- */
body, button, input, select, textarea { font-family: 'Plus Jakarta Sans', sans-serif !important; }

/* --- PAPEL REALISTA LUXO (Skeuomorphism) --- */
#cont-doc {
  font-family: 'EB Garamond', serif !important;
  background-color: #fcfbf8 !important; /* Off-white linho */
  background-image: 
    radial-gradient(circle at center, transparent 0%, rgba(0,0,0,0.1) 100%),
    url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' opacity='0.04'/%3E%3C/svg%3E"),
    url('https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Coat_of_arms_of_Brazil.svg/200px-Coat_of_arms_of_Brazil.svg.png');
  background-position: center, center, center;
  background-repeat: no-repeat, repeat, no-repeat;
  background-size: cover, 100px 100px, 40%;
  background-blend-mode: normal, multiply, screen;
  box-shadow: 0 30px 60px rgba(0,0,0,0.5), 0 0 100px rgba(212,175,55,0.15) !important;
  border: 1px solid rgba(212,175,55,0.4) !important;
  color: #1a1a1a !important; /* Tinta preta fosca */
  border-radius: 4px;
}

/* --- NEON BORDER NOS FORMULÁRIOS --- */
.cont-form input[type="text"], .cont-form textarea {
  transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
  border-bottom: 2px solid var(--bdr2) !important;
  background: rgba(0,0,0,0.1) !important;
}
.cont-form input[type="text"]:focus, .cont-form textarea:focus {
  border-bottom: 2px solid var(--gold) !important;
  box-shadow: 0 10px 20px rgba(212,175,55,0.15) !important;
  transform: translateY(-3px);
  background: rgba(212,175,55,0.05) !important;
}

/* --- SHIMMER EFFECT BOTÕES --- */
.btn.bgd {
  position: relative; overflow: hidden;
}
.btn.bgd::after {
  content: ''; position: absolute; top: -50%; left: -60%; width: 20%; height: 200%;
  background: rgba(255,255,255,0.4);
  transform: rotate(30deg); transition: all 0.6s ease; opacity: 0; filter: blur(5px);
}
.btn.bgd:hover::after {
  left: 120%; opacity: 1; transition: all 0.6s ease-in-out;
}

/* --- CASCATA DE ANIMAÇÃO --- */
.hist-item { animation: slideUpFade 0.5s ease backwards; }
.hist-item:nth-child(1) { animation-delay: 0.05s; }
.hist-item:nth-child(2) { animation-delay: 0.10s; }
.hist-item:nth-child(3) { animation-delay: 0.15s; }
.hist-item:nth-child(4) { animation-delay: 0.20s; }
.hist-item:nth-child(5) { animation-delay: 0.25s; }
@keyframes slideUpFade {
  0% { opacity: 0; transform: translateY(15px); }
  100% { opacity: 1; transform: translateY(0); }
}
"""

if '/* --- PAPEL REALISTA LUXO (Skeuomorphism) --- */' not in content:
    content = content.replace('</style>\n</head>', css_to_add + '\n</style>\n</head>')

# Add Custom Cursor HTML and JS
html_to_add = '<div class="custom-cursor" id="ccur"></div>'
js_to_add = """
// --- LOGICA CURSOR PERSONALIZADO ---
const ccur = document.getElementById('ccur');
if(ccur && window.matchMedia("(pointer: fine)").matches) {
    document.addEventListener('mousemove', (e) => {
        ccur.style.transform = `translate(${e.clientX - 5}px, ${e.clientY - 5}px)`;
    });
    document.addEventListener('mouseover', (e) => {
        if(e.target.tagName.match(/A|BUTTON|INPUT|TEXTAREA|SELECT/i) || e.target.closest('.btn') || e.target.closest('.hist-item')) {
            ccur.classList.add('hovering');
        } else {
            ccur.classList.remove('hovering');
        }
    });
}
"""

if 'id="ccur"' not in content:
    content = content.replace('</body>', html_to_add + '\n</body>')
    # Inject JS inside the script
    content = content.replace('window.sendChat = function() {', js_to_add + '\n\nwindow.sendChat = function() {')

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Design changes injected successfully!")
