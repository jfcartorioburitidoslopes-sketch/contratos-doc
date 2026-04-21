import sys

file_path = r'C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\index.html'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add CSS before </style> (the first one)
css_to_add = """
/* --- ZEN MODE --- */
body.zen-mode .sb { transform: translateX(-100%); }
body.zen-mode .main { margin-left: 0; }
body.zen-mode #card-campos, body.zen-mode #card-clausulas, body.zen-mode .card-hd { display: none !important; }
body.zen-mode .layout { grid-template-columns: 1fr; }
body.zen-mode .doc-wrap { max-height: 88vh; padding: 60px 80px; box-shadow: 0 0 80px rgba(212,175,55,0.1); transform: scale(1.02); transition: all 0.4s ease; border-color: var(--gold); }
body.zen-mode .tbar { background: transparent; border: none; }
body.zen-mode .card { background: transparent; border: none; box-shadow: none; }

/* --- FLASH HIGHLIGHT --- */
@keyframes docFlash {
  0% { box-shadow: inset 0 0 60px rgba(212,175,55,0.4), 0 0 20px rgba(212,175,55,0.2); }
  100% { box-shadow: inset 0 0 20px rgba(0,0,0,0.05); }
}
.doc-flash { animation: docFlash 0.6s ease-out; }

/* --- SKELETON LOADER --- */
.skel-wrap { padding: 20px; }
.skel-line { height: 14px; background: rgba(255,255,255,0.08); border-radius: 4px; margin-bottom: 12px; animation: pulseSkel 1.5s infinite; }
.skel-line.w80 { width: 80%; }
.skel-line.w60 { width: 60%; }
.skel-line.w90 { width: 90%; }
@keyframes pulseSkel { 0%, 100% { opacity: 0.4; } 50% { opacity: 1; } }
"""
content = content.replace('</style>\n</head>', css_to_add + '</style>\n</head>')

# 2. Add Zen Button to Topbar
zen_btn = '<button class="btn boo bsm" id="btn-zen" onclick="toggleZenMode()" title="Ctrl + M">🧘 Modo Foco</button>\n        '
content = content.replace('<button class="btn boo bsm" onclick="abrirGeradorIA()">', zen_btn + '<button class="btn boo bsm" onclick="abrirGeradorIA()">')

# 3. Add JS Functions before </script>
js_to_add = """
// --- NOVAS FUNCIONALIDADES FRONTEND ---
function toggleZenMode() {
  document.body.classList.toggle('zen-mode');
  var isZen = document.body.classList.contains('zen-mode');
  var btn = document.getElementById('btn-zen');
  if(btn) btn.innerHTML = isZen ? '🔍 Sair do Foco' : '🧘 Modo Foco';
  toast(isZen ? 'Modo Foco Ativado (Pressione Ctrl+M para sair)' : 'Modo Foco Desativado');
}

// Atalhos de Teclado
document.addEventListener('keydown', function(e) {
  if (e.ctrlKey && e.key.toLowerCase() === 'm') { e.preventDefault(); toggleZenMode(); }
  if (e.ctrlKey && e.key.toLowerCase() === 's') { e.preventDefault(); if(typeof salvarContrato === 'function') salvarContrato(); }
  if (e.ctrlKey && e.key.toLowerCase() === 'p') { e.preventDefault(); if(typeof impCont === 'function') impCont(); }
});

// Interceptar o prvCont para adicionar o Flash
if(typeof prvCont === 'function') {
  var originalPrvCont = prvCont;
  prvCont = function() {
    originalPrvCont();
    var doc = document.getElementById('cont-doc');
    if(doc && !document.body.classList.contains('zen-mode')) {
      doc.classList.remove('doc-flash');
      void doc.offsetWidth; // trigger reflow
      doc.classList.add('doc-flash');
    }
  };
}
"""
content = content.replace('})();\n</script>', js_to_add + '\n})();\n</script>')

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)
print('Done')
