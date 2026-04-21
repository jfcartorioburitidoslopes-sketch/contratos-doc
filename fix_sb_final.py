import sys

file_path = r'C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\index.html'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# Fix the CSS for hiding
content = content.replace(
    'body.sb-closed .sb { margin-left: -300px !important; opacity: 0 !important; visibility: hidden !important; }',
    'body.sb-closed .sb { display: none !important; }'
)

# Fix the JS function
old_js = """function toggleSidebar() {
  document.body.classList.toggle('sb-closed');
}"""

new_js = """window.toggleSidebar = function() {
  document.body.classList.toggle('sb-closed');
  if(typeof toast === 'function') {
    toast(document.body.classList.contains('sb-closed') ? 'Menu oculto!' : 'Menu visível!');
  }
};"""

content = content.replace(old_js, new_js)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(content)
print('Fixed!')
