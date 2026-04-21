import sys
import re

file_path = r'C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\index.html'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Fix cursor speed (remove transform from transition)
old_cursor = "transition: transform 0.15s ease-out, background 0.15s ease-out, box-shadow 0.15s ease-out;"
new_cursor = "transition: background 0.15s ease-out, box-shadow 0.15s ease-out;"
content = content.replace(old_cursor, new_cursor)

# 2. Simplify paper texture so it works 100% on all browsers
old_paper = """#cont-doc {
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
}"""

new_paper = """#cont-doc {
  font-family: 'EB Garamond', serif !important;
  background-color: #fdfbf7 !important; /* Off-white */
  background-image: url('https://upload.wikimedia.org/wikipedia/commons/thumb/b/bf/Coat_of_arms_of_Brazil.svg/200px-Coat_of_arms_of_Brazil.svg.png');
  background-position: center center;
  background-repeat: no-repeat;
  background-size: 50%;
  box-shadow: 0 30px 60px rgba(0,0,0,0.5) !important;
  border: 1px solid #d4af37 !important;
  color: #111 !important;
  border-radius: 8px !important;
}
#cont-doc::before {
  content: ''; position: absolute; top:0; left:0; width:100%; height:100%;
  background: rgba(253, 251, 247, 0.94); /* Overlays the watermark so it's subtle */
  pointer-events: none; z-index: 0; border-radius: 8px;
}
#cont-doc > * { position: relative; z-index: 1; } /* Keeps text above watermark */
"""
if old_paper in content:
    content = content.replace(old_paper, new_paper)
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Fixed cursor speed and simplified paper texture!")
else:
    print("Could not find the paper css.")

