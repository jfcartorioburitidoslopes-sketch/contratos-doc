import sys

file_path = r'C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\index.html'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Fix CSS
content = content.replace(
    'body.sb-closed .sb { transform: translateX(-100%); }',
    'body.sb-closed .sb { transform: translateX(-100%) !important; }'
)
content = content.replace(
    'body.sb-closed .main { margin-left: 0; }',
    'body.sb-closed .main { margin-left: 0 !important; }'
)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)
print('Done fixing css!')
