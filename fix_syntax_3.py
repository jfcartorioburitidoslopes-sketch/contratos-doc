import sys
import re

file_path = r'C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\index.html'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Fix the broken Javascript string
fixed_str = "var html='<!doctype html><html><head><meta charset=\"utf-8\"><title>Contrato</title></head><body>'+el.innerHTML+'</body></html>';"

content = re.sub(r"var html='<!doctype html><html><head><meta charset=\"utf-8\"><title>Contrato</title></head><body>'\+el\.innerHTML\+'<div class=\"custom-cursor\" id=\"ccur\"></div>\n</body></html>';", fixed_str, content)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)

print("Fixed the syntax error AGAIN!")
