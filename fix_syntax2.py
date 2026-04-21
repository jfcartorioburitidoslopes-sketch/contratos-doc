import sys

file_path = r'C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\index.html'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Fix the broken Javascript string
broken_str = """var html='<!doctype html><html><head><meta charset="utf-8"><title>Contrato</title></head><body>'+el.innerHTML+'
    <canvas id="confetti-canvas"></canvas>
    <button class="theme-btn" onclick="window.toggleTheme()" title="Trocar Tema">☀️</button>
    <button class="mic-btn" id="micBtn" onclick="window.toggleDictation()" title="Ditado de Voz">🎤</button>
    
</body></html>';"""

fixed_str = "var html='<!doctype html><html><head><meta charset=\"utf-8\"><title>Contrato</title></head><body>'+el.innerHTML+'</body></html>';"

if broken_str in content:
    content = content.replace(broken_str, fixed_str)
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Fixed syntax error in JS!")
else:
    print("Broken string not found! Let me try a more generic replace.")
    # Generic replace
    import re
    content = re.sub(r"var html='<!doctype html><html><head><meta charset=\"utf-8\"><title>Contrato</title></head><body>'\+el\.innerHTML\+'\n.*?</body></html>';", fixed_str, content, flags=re.DOTALL)
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Used generic regex fix!")
