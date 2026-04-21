import sys

file_path = r'C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\index.html'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Fix Particles Z-Index
content = content.replace('#particles-js { position: absolute; inset: 0; z-index: -1; overflow: hidden; }', '#particles-js { position: absolute; inset: 0; z-index: 0; overflow: hidden; }\n.auth-box { position: relative; z-index: 10; }')

# 2. Fix ContentEditable
content = content.replace('<div class="doc-wrap" id="cont-doc"></div>', '<div class="doc-wrap" id="cont-doc" contenteditable="true" spellcheck="false" title="Clique para editar diretamente!"></div>')

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)
print('Fixed visual bugs!')
