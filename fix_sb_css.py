import sys

file_path = r'C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\index.html'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Replace sidebar toggle CSS
old_css1 = 'body.sb-closed .sb { transform: translateX(-100%) !important; }'
new_css1 = 'body.sb-closed .sb { margin-left: -300px !important; opacity: 0 !important; visibility: hidden !important; }'

old_css2 = 'body.sb-closed .main { margin-left: 0 !important; }'
new_css2 = 'body.sb-closed .main { margin-left: 0 !important; }' # keep same

content = content.replace(old_css1, new_css1)
content = content.replace('body.sb-closed .sb { transform: translateX(-100%); }', new_css1)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)
print('CSS updated to be bulletproof!')
