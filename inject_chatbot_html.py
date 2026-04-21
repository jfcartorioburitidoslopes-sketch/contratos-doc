import sys

file_path = r'C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\index.html'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

chat_html = """
<button class="chat-btn" onclick="document.getElementById('chatPanel').classList.toggle('open')" style="z-index:9999;">🤖</button>
<div class="chat-panel" id="chatPanel" style="z-index:9999;">
  <div class="chat-hd">
    <span>IA Jurídica</span>
    <span style="cursor:pointer" onclick="document.getElementById('chatPanel').classList.remove('open')">✕</span>
  </div>
  <div class="chat-bd" id="chatBd">
    <div class="msg-bot">Olá! Sou o assistente de IA do ContratosDoc. Me peça para sugerir uma cláusula, revisar o texto ou tirar dúvidas sobre o sistema. 🪄</div>
  </div>
  <div class="chat-in">
    <input type="text" id="chatInp" placeholder="Digite seu pedido..." onkeydown="if(event.key==='Enter') window.sendChat()">
    <button onclick="window.sendChat()">➤</button>
  </div>
</div>
"""

if 'class="chat-btn"' not in content:
    content = content.replace('</script>\n</body>', '</script>\n' + chat_html + '\n</body>')
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Injetou Chatbot HTML!")
else:
    print("Chatbot HTML já estava lá!")

