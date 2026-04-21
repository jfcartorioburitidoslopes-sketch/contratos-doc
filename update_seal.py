import sys

file_path = r'C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\index.html'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

old_hash = "`🔐 Documento Autenticado via Blockchain ContratosDoc<br>HASH SHA-256: ${hashStr}<br>IP Registrado: Confidencial | ${new Date().toLocaleString('pt-BR')}`"
new_hash = "`🔐 Documento Autenticado via Sistema Oficial<br>HASH de Segurança: ${hashStr}<br>Verifique a autenticidade apontando a câmera do celular para o rodapé ou acessando: <b>cartoriodoc-pro.netlify.app/validar</b><br>Registrado em: ${new Date().toLocaleString('pt-BR')}`"

if old_hash in content:
    content = content.replace(old_hash, new_hash)
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)
    print("Selo atualizado!")
else:
    print("Selo antigo não encontrado.")
