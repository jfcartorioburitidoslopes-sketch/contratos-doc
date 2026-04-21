import sys

file_path = r'C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\index.html'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Add Sidebar Toggle CSS
css_to_add = """
/* --- SIDEBAR TOGGLE --- */
body.sb-closed .sb { transform: translateX(-100%); }
body.sb-closed .main { margin-left: 0; }
"""
content = content.replace('</style>\n</head>', css_to_add + '</style>\n</head>')

# 2. Add Sidebar Toggle Button
btn_html = '<button class="btn boo bsm" onclick="toggleSidebar()" style="margin-right: 12px; font-size: 16px; padding: 4px 10px;" title="Esconder/Mostrar Menu">☰</button>\n      <h1'
content = content.replace('<h1', btn_html, 1)

# 3. Increase Firma-Box Height
content = content.replace('min-height: 80px;', 'min-height: 160px;')
content = content.replace('min-height: 70px;', 'min-height: 160px;') # Fallback just in case

# 4. Fix Date/Location Position (injection logic)
content = content.replace(
    "var sigEl=docEl.querySelector('.sig-main')||docEl.querySelector('.firma-box');", 
    "var sigEl=docEl.querySelector('.req-loc')||docEl.querySelector('.sig-main')||docEl.querySelector('.firma-box');"
)

# 5. Add toggleSidebar function
js_to_add = """
function toggleSidebar() {
  document.body.classList.toggle('sb-closed');
}
"""
content = content.replace('// --- NOVAS FUNCIONALIDADES FRONTEND ---', '// --- NOVAS FUNCIONALIDADES FRONTEND ---\n' + js_to_add)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)
print('Done fixing!')
