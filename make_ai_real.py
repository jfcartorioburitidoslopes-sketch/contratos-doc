import sys

file_path = r'C:\Users\jfcar\Documents\Codex\2026-04-19-files-mentioned-by-the-user-contratosdoc\index.html'
with open(file_path, 'r', encoding='utf-8') as f:
    content = f.read()

exposures = """
  window._adicionarClausulaInternal = _adicionarClausulaInternal;
  window.renderClausulas = renderClausulas;
  window.prvCont = prvCont;
"""
content = content.replace('  }\n})();\n\n// --- EFEITOS CINEMATOGRAFICOS LOGIN ---', exposures + '  }\n})();\n\n// --- EFEITOS CINEMATOGRAFICOS LOGIN ---')

# Now update window.sendChat to actually inject clauses!
old_sendChat = """window.sendChat = function() {
  let inp = document.getElementById('chatInp');
  let val = inp.value.trim();
  if(!val) return;
  let bd = document.getElementById('chatBd');
  bd.innerHTML += `<div class="msg-user">${val}</div>`;
  inp.value = '';
  bd.scrollTop = bd.scrollHeight;
  
  setTimeout(() => {
    let resposta = "Entendido! Sou um assistente virtual em fase de treinamento. Em breve serei capaz de injetar essa solicitação diretamente no seu documento! 🚀";
    if(val.toLowerCase().includes('multa')) resposta = "Ótima ideia. Eu posso redigir uma cláusula de 'Multa Penal de 10% cumulada com juros de mora de 1% ao mês'. Fica excelente!";
    if(val.toLowerCase().includes('lgpd')) resposta = "A LGPD é crucial. Sugiro a cláusula padrão nº 4 do seu sistema para máxima proteção dos dados do cliente.";
    bd.innerHTML += `<div class="msg-bot">${resposta}</div>`;
    bd.scrollTop = bd.scrollHeight;
  }, 1200);
}"""

new_sendChat = """window.sendChat = function() {
  let inp = document.getElementById('chatInp');
  let val = inp.value.trim();
  if(!val) return;
  let bd = document.getElementById('chatBd');
  bd.innerHTML += `<div class="msg-user">${val}</div>`;
  inp.value = '';
  bd.scrollTop = bd.scrollHeight;
  
  setTimeout(() => {
    let resposta = "Entendido! Infelizmente, a integração com o servidor GPT real ainda não foi concluída. Mas... eu posso te mostrar meus truques offline! Tente me pedir uma cláusula de 'multa', 'lgpd' ou 'eletrônica'!";
    let injected = false;
    
    if(val.toLowerCase().includes('multa')) {
        resposta = "Pronto! Acabei de injetar uma cláusula de Multa Penal por Atraso diretamente no seu documento. Dê uma olhada lá!";
        if(window._adicionarClausulaInternal) {
            window._adicionarClausulaInternal("Cláusula complementar — DA MULTA E INADIMPLÊNCIA: O atraso no pagamento de qualquer obrigação pecuniária sujeitará a parte devedora ao pagamento de multa penal irredutível de 10% (dez por cento) sobre o valor do débito, acrescida de juros de mora de 1% ao mês e correção monetária pelo IGP-M.");
            injected = true;
        }
    } else if(val.toLowerCase().includes('lgpd') || val.toLowerCase().includes('dados')) {
        resposta = "Excelente pedido. Inseri a cláusula de proteção de dados (LGPD) no seu contrato para garantir a segurança jurídica da sua serventia.";
        if(window._adicionarClausulaInternal) {
            window._adicionarClausulaInternal("Cláusula complementar — DA LEI GERAL DE PROTEÇÃO DE DADOS (LGPD): As partes autorizam o tratamento de seus dados pessoais constantes neste instrumento estritamente para os fins de cumprimento das obrigações aqui pactuadas, em conformidade com a Lei nº 13.709/2018, comprometendo-se a zelar pelo sigilo e segurança das informações.");
            injected = true;
        }
    } else if(val.toLowerCase().includes('eletronica') || val.toLowerCase().includes('eletrônica') || val.toLowerCase().includes('whatsapp')) {
        resposta = "Feito! Adicionei a cláusula permitindo assinaturas via plataformas online e citações via WhatsApp. Super moderno!";
        if(window._adicionarClausulaInternal) {
            window._adicionarClausulaInternal("Cláusula complementar — DA ASSINATURA ELETRÔNICA E COMUNICAÇÕES: As partes reconhecem a plena validade jurídica deste instrumento caso assinado por meios eletrônicos (Medida Provisória nº 2.200-2/2001). Ademais, concordam que todas as notificações, avisos e citações referentes a este contrato poderão ser realizadas via aplicativo de mensagens (WhatsApp) ou e-mail cadastrado.");
            injected = true;
        }
    }
    
    bd.innerHTML += `<div class="msg-bot">${resposta}</div>`;
    bd.scrollTop = bd.scrollHeight;
    
    if(injected && window.renderClausulas && window.prvCont) {
        window.renderClausulas();
        window.prvCont();
    }
  }, 800);
}"""

if old_sendChat in content:
    content = content.replace(old_sendChat, new_sendChat)
    with open(file_path, 'w', encoding='utf-8') as f:
        f.write(content)
    print("AI is now real!")
else:
    print("Could not find old_sendChat. Let's inspect.")
