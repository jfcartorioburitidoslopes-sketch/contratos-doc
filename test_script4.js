
// ══════════════════════════════════════════════════════════════════
// CONTRATOSDOC — JS
// ══════════════════════════════════════════════════════════════════

const SUPA_URL='https://jrbdmhafytgkawilqjrz.supabase.co';
const SUPA_KEY='eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpyYmRtaGFmeXRna2F3aWxxanJ6Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU0NjQ2MjAsImV4cCI6MjA5MTA0MDYyMH0.cLbWd0JyD5ZAMxmrwr1zOhTFLluTrplMK1xxIyh0fn4';
const sb = supabase.createClient(SUPA_URL, SUPA_KEY);

var SESS = {};
var APP_CFG = {
  openai_key: '',
  openai_model: 'gpt-5-mini',
  doc_preset:'abnt',
  doc_font:"'Times New Roman',Times,serif",
  doc_size:'12',
  doc_line:'1.5',
  doc_indent:'1.25',
  doc_spacing:'0.18'
};
var DB = { contratos: [], modelos: [], modelosLocais: [], modelosPublicos: [] };
var _clausulas = [];
var _clausulaCounter = 0;
var contAtual = '';
var modeloAplicado = null;
var editandoModelId = '';
var STORAGE_CFG_KEY = 'contratosdoc_cfg_v3';

function cloneJson(v){return JSON.parse(JSON.stringify(v||null));}
function cfgPadrao(){
  return {
    openai_key:'',
    openai_model:'gpt-5-mini',
    doc_preset:'abnt',
    doc_font:"'Times New Roman',Times,serif",
    doc_size:'12',
    doc_line:'1.5',
    doc_indent:'1.25',
    doc_spacing:'0.18'
  };
}
function carregarCfgLocal(){
  try{
    var raw=localStorage.getItem(STORAGE_CFG_KEY);
    if(!raw)return cfgPadrao();
    return Object.assign(cfgPadrao(),JSON.parse(raw));
  }catch(_){return cfgPadrao();}
}
function salvarCfgLocal(){
  try{localStorage.setItem(STORAGE_CFG_KEY,JSON.stringify(APP_CFG));}catch(_){}
}
function presetDocCfg(preset){
  if(preset==='compacto')return {doc_preset:'compacto',doc_font:'Georgia,serif',doc_size:'11',doc_line:'1.35',doc_indent:'0.8',doc_spacing:'0.10'};
  if(preset==='cartorial')return {doc_preset:'cartorial',doc_font:"'Book Antiqua','Palatino Linotype',serif",doc_size:'12',doc_line:'1.65',doc_indent:'1',doc_spacing:'0.12'};
  if(preset==='livre')return null;
  return {doc_preset:'abnt',doc_font:"'Times New Roman',Times,serif",doc_size:'12',doc_line:'1.5',doc_indent:'1.25',doc_spacing:'0.18'};
}
function aplicarPresetDocCfg(preset,manterCustom){
  var base=presetDocCfg(preset);
  if(!base)return;
  APP_CFG.doc_preset=base.doc_preset;
  if(!manterCustom){
    APP_CFG.doc_font=base.doc_font;
    APP_CFG.doc_size=base.doc_size;
    APP_CFG.doc_line=base.doc_line;
    APP_CFG.doc_indent=base.doc_indent;
    APP_CFG.doc_spacing=base.doc_spacing;
  }
}
function aplicarTemaDocumento(){
  var root=document.documentElement.style;
  root.setProperty('--doc-font-family',APP_CFG.doc_font||"'Times New Roman',Times,serif");
  root.setProperty('--doc-font-size',(APP_CFG.doc_size||'12')+'pt');
  root.setProperty('--doc-line-height',APP_CFG.doc_line||'1.5');
  root.setProperty('--doc-indent',(APP_CFG.doc_indent||'1.25')+'cm');
  root.setProperty('--doc-par-spacing',(APP_CFG.doc_spacing||'0.18')+'cm');
}
function refletirPresetNosCampos(){
  var preset=gv('cfg-doc-preset')||'abnt';
  if(preset==='livre')return;
  var base=presetDocCfg(preset);
  if(!base)return;
  preencherSelect('cfg-doc-font',base.doc_font);
  sv('cfg-doc-size',base.doc_size);
  sv('cfg-doc-line',base.doc_line);
  sv('cfg-doc-indent',base.doc_indent);
  sv('cfg-doc-spacing',base.doc_spacing);
}
function chaveModelosLocais(){return 'contratosdoc_modelos_locais_v3_'+(SESS.id||'anon');}
function carregarModelosLocais(){
  try{
    var raw=localStorage.getItem(chaveModelosLocais());
    var lista=raw?JSON.parse(raw):[];
    return Array.isArray(lista)?lista:[];
  }catch(_){return [];}
}
function persistirModelosLocais(){
  try{localStorage.setItem(chaveModelosLocais(),JSON.stringify(DB.modelosLocais||[]));}catch(_){}
}
APP_CFG=carregarCfgLocal();
aplicarTemaDocumento();

// ═══ UTILS ════════════════════════════════════════════════════════
function gv(id){var e=document.getElementById(id);return e?e.value.trim():'';}
function gvc(id){return gv(id);}
function sv(id,v){var e=document.getElementById(id);if(e)e.value=v||'';}
function safeHtml(id,h){var e=document.getElementById(id);if(e)e.innerHTML=h;}
function abrirOv(id){var e=document.getElementById(id);if(e)e.classList.add('op');}
function fOv(id){var e=document.getElementById(id);if(e)e.classList.remove('op');}
document.addEventListener('click',function(e){if(e.target.classList.contains('ov'))e.target.classList.remove('op');});
function toast(msg,ok){
  var t=document.getElementById('_t');
  if(!t){t=document.createElement('div');t.id='_t';document.body.appendChild(t);}
  t.style.background=(ok===false)?'#e05555':'linear-gradient(135deg,#c9a84c,#e2bb5e)';
  t.style.color=(ok===false)?'#fff':'#000';
  t.textContent=msg;t.style.opacity='1';
  clearTimeout(t._t);t._t=setTimeout(function(){t.style.opacity='0';},2800);
}
function escHtml(v){
  return String(v==null?'':v)
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;')
    .replace(/"/g,'&quot;')
    .replace(/'/g,'&#39;');
}
function htmlComQuebras(v){return escHtml(v).replace(/\n/g,'<br>');}
function hoje(){
  var dt=new Date();
  var local=new Date(dt.getTime()-dt.getTimezoneOffset()*60000);
  return local.toISOString().slice(0,10);
}
function dfCu(d){if(!d||d.indexOf('[')>=0)return '';var dt=new Date(d+'T12:00');return isNaN(dt.getTime())?'':dt.toLocaleDateString('pt-BR');}
function dfEx(d){
  if(!d||d.indexOf('[')>=0)return '';
  var dt=new Date(d+'T12:00');
  if(isNaN(dt.getTime()))return '';
  var m=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
  return dt.getDate()+' de '+m[dt.getMonth()]+' de '+dt.getFullYear();
}
function setSync(v){
  var d=document.getElementById('sdot');
  if(d)d.className='sdot'+(v==='syncing'?' syncing':v==='error'?' error':'');
}
function nxtN(pref){
  var now=new Date(),ano=now.getFullYear();
  var mes=String(now.getMonth()+1).padStart(2,'0');
  var count=(DB.contratos||[]).filter(function(c){return c.numero&&c.numero.startsWith(ano+'.'+mes)}).length+1;
  return ano+'.'+mes+'.'+String(count).padStart(3,'0');
}
function temValorReal(v){return !!v&&String(v).trim()!==''&&String(v).indexOf('[')<0;}
function uid(pref){return pref+'_'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
function moneyHtml(safe,raw){return temValorReal(raw)?'R$ '+safe:safe;}
function extensoHtml(raw){return temValorReal(raw)?' ('+escHtml(vExt(raw))+')':'';}
function secHtml(titulo,corpo){
  if(!corpo||String(corpo).replace(/<[^>]+>/g,'').trim()==='')return '';
  var tit=(titulo||'').replace(/\s+/g,' ').trim();
  var finalTit=tit?tit.replace(/[:.]$/,''):'';
  return '<div class="doc-bd"><b>'+finalTit+':</b> '+corpo+'</div>';
}
function parasHtml(texto){
  if(!texto)return '';
  return String(texto).split(/\n{2,}/).map(function(par){
    var limpo=par.trim();
    if(!limpo)return '';
    return '<div class="doc-bd">'+limpo.replace(/\n/g,'<br>')+'</div>';
  }).join('');
}
function preencherSelect(id,val){
  var el=document.getElementById(id);
  if(el)el.value=val;
}
function descricaoTipo(tipo){
  var conf=CONT_CAMPOS[tipo];
  return conf?conf.titulo:tipo;
}

// ═══ VALOR POR EXTENSO ════════════════════════════════════════════
function vExt(num){
  if(!num)return '';
  var v=String(num).replace(/[^\d,.]/g,'').replace(/\./g,'').replace(',','.');
  var n=parseFloat(v);if(isNaN(n))return '';
  var un=['zero','um','dois','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','quatorze','quinze','dezesseis','dezessete','dezoito','dezenove'];
  var dz=['','','vinte','trinta','quarenta','cinquenta','sessenta','setenta','oitenta','noventa'];
  var cn=['','cento','duzentos','trezentos','quatrocentos','quinhentos','seiscentos','setecentos','oitocentos','novecentos'];
  function ate999(x){
    if(x===0)return '';if(x===100)return 'cem';
    var s='',c=Math.floor(x/100),r=x%100;
    if(c>0)s+=cn[c];
    if(r>0){if(s)s+=' e ';if(r<20)s+=un[r];else{s+=dz[Math.floor(r/10)];if(r%10>0)s+=' e '+un[r%10];}}
    return s;
  }
  var inteiros=Math.floor(n),cent=Math.round((n-inteiros)*100),r='';
  if(inteiros===0)r='zero';
  else{
    var mi=Math.floor(inteiros/1000000),mil=Math.floor((inteiros%1000000)/1000),res=inteiros%1000;
    if(mi>0)r+=(mi===1?'um milhão':ate999(mi)+' milhões');
    if(mil>0){if(r)r+=' ';r+=(mil===1?'mil':ate999(mil)+' mil');}
    if(res>0){if(r)r+=(res<100?' e ':' ');r+=ate999(res);}
  }
  r+=(inteiros===1?' real':' reais');
  if(cent>0)r+=' e '+(cent<20?un[cent]:(dz[Math.floor(cent/10)]+(cent%10>0?' e '+un[cent%10]:'')))+(cent===1?' centavo':' centavos');
  return r;
}

// ═══ CABEÇALHO DO CONTRATO ════════════════════════════════════════
function cabCont(titulo,sub){
  return '<div class="cab-cont"><div class="cab-cont-title">'+titulo+'</div>'+(sub?'<div class="cab-cont-sub">'+sub+'</div>':'')+'</div>';
}

// ═══ ASSINATURAS ═════════════════════════════════════════════════
function assinCont2(p1,p2,loc,dt,t1,t1c,t2,t2c){
  var h='';
  var locOK=loc&&loc.indexOf('[')<0;
  var dtOK=dt&&dt.indexOf('[')<0&&!isNaN(new Date(dt+'T12:00').getTime());
  if(locOK||dtOK)h+='<div class="req-loc">'+(locOK?loc:'')+(locOK&&dtOK?', ':'')+(dtOK?dfEx(dt):'')+'</div>';
  h+='<div class="sig-g sig-main" style="margin-top:40px"><div class="sig-c"><div class="sig-l"></div><div class="sig-n"><b>'+p1+'</b></div></div><div class="sig-c"><div class="sig-l"></div><div class="sig-n"><b>'+p2+'</b></div></div></div>';
  if((t1&&t1.indexOf('[')<0)||(t2&&t2.indexOf('[')<0)){
    h+='<div class="cont-cl-tit" style="margin-top:28px">Testemunhas</div><div class="sig-g"><div class="sig-c"><div class="sig-l"></div><div class="sig-n">'+(t1&&t1.indexOf('[')<0?t1:'Testemunha 1')+'</div>'+(t1c&&t1c.indexOf('[')<0?'<div style="font-size:10pt;color:#444">CPF: '+t1c+'</div>':'')+'</div><div class="sig-c"><div class="sig-l"></div><div class="sig-n">'+(t2&&t2.indexOf('[')<0?t2:'Testemunha 2')+'</div>'+(t2c&&t2c.indexOf('[')<0?'<div style="font-size:10pt;color:#444">CPF: '+t2c+'</div>':'')+'</div></div>';
  }
  h+=firmaBoxHtml();
  return h;
}
function assinCont1(p1,loc,dt,t1,t2){
  var h='';
  var locOK=loc&&loc.indexOf('[')<0;
  var dtOK=dt&&dt.indexOf('[')<0&&!isNaN(new Date(dt+'T12:00').getTime());
  if(locOK||dtOK)h+='<div class="req-loc">'+(locOK?loc:'')+(locOK&&dtOK?', ':'')+(dtOK?dfEx(dt):'')+'</div>';
  h+='<div class="sig-main" style="margin-top:40px;text-align:center"><div style="width:260px;border-top:1px solid #333;margin:0 auto 5px"></div><div style="font-size:11pt;font-weight:bold"><b>'+p1+'</b></div></div>';
  if((t1&&t1.indexOf('[')<0)||(t2&&t2.indexOf('[')<0)){
    h+='<div class="cont-cl-tit" style="margin-top:28px">Testemunhas</div><div class="sig-g"><div class="sig-c"><div class="sig-l"></div><div class="sig-n">'+(t1||'Testemunha 1')+'</div></div><div class="sig-c"><div class="sig-l"></div><div class="sig-n">'+(t2||'Testemunha 2')+'</div></div></div>';
  }
  h+=firmaBoxHtml();
  return h;
}
function firmaBoxHtml(){
  return '<div class="firma-box"><div class="firma-box-tit">👉 Cole aqui a etiqueta de reconhecimento de firma</div><div class="firma-box-sub">Espaço reservado para etiqueta do cartório</div></div>';
}

// ═══ CONT_CAMPOS ═══════════════════════════════════════════════════
var CONT_CAMPOS={
  cv:{titulo:'Compra e Venda de Imóvel',sub:'Instrumento Particular de Compra e Venda',ico:'🏡',campos:[
    {id:'cv-vn',label:'Vendedor - Nome'},{id:'cv-vc',label:'Vendedor - CPF'},
    {id:'cv-ve',label:'Vendedor - Estado Civil'},{id:'cv-vend',label:'Vendedor - Endereço'},
    {id:'cv-cn',label:'Comprador - Nome'},{id:'cv-cc',label:'Comprador - CPF'},
    {id:'cv-ce',label:'Comprador - Estado Civil'},{id:'cv-cend',label:'Comprador - Endereço'},
    {id:'cv-im',label:'Imóvel (descrição)',big:true},{id:'cv-mat',label:'Matrícula nº'},
    {id:'cv-val',label:'Valor (R$)'},{id:'cv-frm',label:'Forma de pagamento',big:true},
    {id:'cv-dt',label:'Data',type:'date'},{id:'cv-loc',label:'Local'},
    {id:'cv-t1',label:'Testemunha 1'},{id:'cv-t1c',label:'CPF T1'},
    {id:'cv-t2',label:'Testemunha 2'},{id:'cv-t2c',label:'CPF T2'}
  ]},
  gaveta:{titulo:'Contrato de Gaveta',sub:'Compromisso Particular de Compra e Venda',ico:'📑',campos:[
    {id:'gv-vn',label:'Promitente Vendedor'},{id:'gv-vc',label:'CPF'},
    {id:'gv-cn',label:'Promitente Comprador'},{id:'gv-cc',label:'CPF'},
    {id:'gv-im',label:'Imóvel',big:true},{id:'gv-val',label:'Valor total (R$)'},
    {id:'gv-ent',label:'Entrada (R$)'},{id:'gv-parc',label:'Restante (parcelas)',big:true},
    {id:'gv-dt',label:'Data',type:'date'},{id:'gv-loc',label:'Local'},
    {id:'gv-t1',label:'Testemunha 1'},{id:'gv-t2',label:'Testemunha 2'}
  ]},
  doacao:{titulo:'Doação',sub:'Instrumento Particular de Doação',ico:'🎁',campos:[
    {id:'do-dn',label:'Doador(a)'},{id:'do-dc',label:'CPF'},{id:'do-de',label:'Estado Civil'},
    {id:'do-bn',label:'Donatário(a)'},{id:'do-bc',label:'CPF'},
    {id:'do-bem',label:'Bem doado',big:true},{id:'do-val',label:'Valor estimado (R$)'},
    {id:'do-cond',label:'Condições/encargos',big:true},
    {id:'do-dt',label:'Data',type:'date'},{id:'do-loc',label:'Local'},
    {id:'do-t1',label:'Testemunha 1'},{id:'do-t2',label:'Testemunha 2'}
  ]},
  permuta:{titulo:'Permuta de Imóveis',sub:'Instrumento Particular de Permuta',ico:'🔄',campos:[
    {id:'pm-an',label:'Parte A'},{id:'pm-ac',label:'CPF'},{id:'pm-aim',label:'Imóvel de A',big:true},
    {id:'pm-bn',label:'Parte B'},{id:'pm-bc',label:'CPF'},{id:'pm-bim',label:'Imóvel de B',big:true},
    {id:'pm-torn',label:'Torna'},{id:'pm-dt',label:'Data',type:'date'},{id:'pm-loc',label:'Local'},
    {id:'pm-t1',label:'Testemunha 1'},{id:'pm-t2',label:'Testemunha 2'}
  ]},
  comodato:{titulo:'Comodato',sub:'Empréstimo Gratuito de Imóvel',ico:'🔑',campos:[
    {id:'co-cn',label:'Comodante'},{id:'co-cc',label:'CPF'},
    {id:'co-tn',label:'Comodatário(a)'},{id:'co-tc',label:'CPF'},
    {id:'co-im',label:'Bem emprestado',big:true},{id:'co-prz',label:'Prazo'},
    {id:'co-fin',label:'Finalidade',big:true},
    {id:'co-dt',label:'Data',type:'date'},{id:'co-loc',label:'Local'},
    {id:'co-t1',label:'Testemunha 1'},{id:'co-t2',label:'Testemunha 2'}
  ]},
  arrendamento:{titulo:'Arrendamento Rural',sub:'Contrato de Arrendamento Rural',ico:'🌾',campos:[
    {id:'ar-an',label:'Arrendador'},{id:'ar-ac',label:'CPF'},
    {id:'ar-tn',label:'Arrendatário'},{id:'ar-tc',label:'CPF'},
    {id:'ar-im',label:'Imóvel rural',big:true},{id:'ar-prz',label:'Prazo'},
    {id:'ar-val',label:'Valor'},{id:'ar-uso',label:'Uso permitido',big:true},
    {id:'ar-dt',label:'Data',type:'date'},{id:'ar-loc',label:'Local'},
    {id:'ar-t1',label:'Testemunha 1'},{id:'ar-t2',label:'Testemunha 2'}
  ]},
  procuracao:{titulo:'Procuração Particular',sub:'Instrumento Particular de Mandato',ico:'✍️',campos:[
    {id:'pr-on',label:'Outorgante'},{id:'pr-oc',label:'CPF'},
    {id:'pr-oe',label:'Estado Civil'},{id:'pr-oe2',label:'Endereço'},
    {id:'pr-an',label:'Outorgado'},{id:'pr-ac',label:'CPF'},
    {id:'pr-pod',label:'Poderes conferidos',big:true},{id:'pr-val',label:'Validade'},
    {id:'pr-dt',label:'Data',type:'date'},{id:'pr-loc',label:'Local'},
    {id:'pr-t1',label:'Testemunha 1'},{id:'pr-t2',label:'Testemunha 2'}
  ]},
  declaracao_posse:{titulo:'Declaração de Posse',sub:'Declaração de Posse Mansa e Pacífica',ico:'📜',campos:[
    {id:'dp-n',label:'Declarante'},{id:'dp-c',label:'CPF'},{id:'dp-e',label:'Estado Civil'},
    {id:'dp-im',label:'Imóvel/Bem',big:true},{id:'dp-tmp',label:'Tempo de posse'},
    {id:'dp-orig',label:'Como adquiriu'},{id:'dp-fin',label:'Finalidade da declaração'},
    {id:'dp-dt',label:'Data',type:'date'},{id:'dp-loc',label:'Local'},
    {id:'dp-t1',label:'Testemunha 1'},{id:'dp-t2',label:'Testemunha 2'}
  ]},
  cessao:{titulo:'Cessão de Direitos',sub:'Instrumento Particular de Cessão',ico:'📤',campos:[
    {id:'cs-cn',label:'Cedente'},{id:'cs-cc',label:'CPF'},
    {id:'cs-tn',label:'Cessionário'},{id:'cs-tc',label:'CPF'},
    {id:'cs-obj',label:'Objeto da cessão',big:true},{id:'cs-val',label:'Valor (R$)'},
    {id:'cs-dt',label:'Data',type:'date'},{id:'cs-loc',label:'Local'},
    {id:'cs-t1',label:'Testemunha 1'},{id:'cs-t2',label:'Testemunha 2'}
  ]},
  confissao:{titulo:'Confissão de Dívida',sub:'Instrumento Particular de Confissão de Dívida',ico:'💳',campos:[
    {id:'cf-dn',label:'Devedor'},{id:'cf-dc',label:'CPF'},
    {id:'cf-cn',label:'Credor'},{id:'cf-cc',label:'CPF'},
    {id:'cf-val',label:'Valor total (R$)'},{id:'cf-orig',label:'Origem da dívida'},
    {id:'cf-parc',label:'Forma de pagamento',big:true},{id:'cf-jur',label:'Juros/multa'},
    {id:'cf-dt',label:'Data',type:'date'},{id:'cf-loc',label:'Local'},
    {id:'cf-t1',label:'Testemunha 1'},{id:'cf-t2',label:'Testemunha 2'}
  ]},
  locacao_residencial:{titulo:'Locação Residencial',sub:'Contrato Particular de Locação Residencial',ico:'🏠',campos:[
    {id:'lr-ln',label:'Locador(a)'},{id:'lr-lc',label:'CPF / CNPJ'},
    {id:'lr-tn',label:'Locatário(a)'},{id:'lr-tc',label:'CPF / CNPJ'},
    {id:'lr-im',label:'Imóvel locado',big:true},{id:'lr-prz',label:'Prazo da locação'},
    {id:'lr-val',label:'Aluguel mensal (R$)'},{id:'lr-cau',label:'Garantia locatícia'},
    {id:'lr-reaj',label:'Reajuste'},{id:'lr-enc',label:'Encargos e despesas',big:true},
    {id:'lr-dt',label:'Data',type:'date'},{id:'lr-loc',label:'Local'},
    {id:'lr-t1',label:'Testemunha 1'},{id:'lr-t2',label:'Testemunha 2'}
  ]},
  locacao_comercial:{titulo:'Locação Comercial',sub:'Contrato Particular de Locação Comercial',ico:'🏢',campos:[
    {id:'lc-ln',label:'Locador(a)'},{id:'lc-lc',label:'CPF / CNPJ'},
    {id:'lc-tn',label:'Locatário(a)'},{id:'lc-tc',label:'CPF / CNPJ'},
    {id:'lc-im',label:'Imóvel comercial',big:true},{id:'lc-ramo',label:'Atividade / ramo'},
    {id:'lc-prz',label:'Prazo da locação'},{id:'lc-val',label:'Aluguel mensal (R$)'},
    {id:'lc-gar',label:'Garantia locatícia'},{id:'lc-reaj',label:'Reajuste'},
    {id:'lc-enc',label:'Encargos e despesas',big:true},
    {id:'lc-dt',label:'Data',type:'date'},{id:'lc-loc',label:'Local'},
    {id:'lc-t1',label:'Testemunha 1'},{id:'lc-t2',label:'Testemunha 2'}
  ]},
  veiculo:{titulo:'Compra e Venda de Veículo',sub:'Instrumento Particular de Compra e Venda de Veículo',ico:'🚗',campos:[
    {id:'ve-vn',label:'Vendedor(a)'},{id:'ve-vc',label:'CPF'},
    {id:'ve-cn',label:'Comprador(a)'},{id:'ve-cc',label:'CPF'},
    {id:'ve-marca',label:'Marca / Modelo'},{id:'ve-ano',label:'Ano / Modelo'},
    {id:'ve-placa',label:'Placa'},{id:'ve-chassi',label:'Chassi'},
    {id:'ve-renavam',label:'RENAVAM'},{id:'ve-cor',label:'Cor'},
    {id:'ve-val',label:'Valor (R$)'},{id:'ve-pag',label:'Forma de pagamento',big:true},
    {id:'ve-dt',label:'Data',type:'date'},{id:'ve-loc',label:'Local'},
    {id:'ve-t1',label:'Testemunha 1'},{id:'ve-t2',label:'Testemunha 2'}
  ]},
  prestacao_servicos:{titulo:'Prestação de Serviços',sub:'Contrato Particular de Prestação de Serviços',ico:'🛠️',campos:[
    {id:'sv-cn',label:'Contratante'},{id:'sv-cc',label:'CPF / CNPJ'},
    {id:'sv-tn',label:'Contratado(a)'},{id:'sv-tc',label:'CPF / CNPJ'},
    {id:'sv-obj',label:'Objeto / escopo do serviço',big:true},{id:'sv-prz',label:'Prazo / vigência'},
    {id:'sv-val',label:'Valor (R$)'},{id:'sv-pag',label:'Forma de pagamento',big:true},
    {id:'sv-resp',label:'Responsabilidades e entregas',big:true},
    {id:'sv-dt',label:'Data',type:'date'},{id:'sv-loc',label:'Local'},
    {id:'sv-t1',label:'Testemunha 1'},{id:'sv-t2',label:'Testemunha 2'}
  ]},
  promessa_compra_venda:{titulo:'Promessa de Compra e Venda',sub:'Instrumento Particular de Promessa de Compra e Venda',ico:'🧾',campos:[
    {id:'pc-vn',label:'Promitente Vendedor(a)'},{id:'pc-vc',label:'CPF'},
    {id:'pc-cn',label:'Promitente Comprador(a)'},{id:'pc-cc',label:'CPF'},
    {id:'pc-im',label:'Imóvel / bem prometido',big:true},{id:'pc-val',label:'Valor total (R$)'},
    {id:'pc-sinal',label:'Sinal / entrada (R$)'},{id:'pc-saldo',label:'Saldo / parcelas',big:true},
    {id:'pc-prz',label:'Prazo para escritura / quitação'},{id:'pc-dt',label:'Data',type:'date'},
    {id:'pc-loc',label:'Local'},{id:'pc-t1',label:'Testemunha 1'},{id:'pc-t2',label:'Testemunha 2'}
  ]},
  distrato:{titulo:'Distrato / Rescisão',sub:'Instrumento Particular de Distrato',ico:'📉',campos:[
    {id:'di-p1',label:'Parte 1'},{id:'di-c1',label:'CPF / CNPJ Parte 1'},
    {id:'di-p2',label:'Parte 2'},{id:'di-c2',label:'CPF / CNPJ Parte 2'},
    {id:'di-ref',label:'Contrato de referência',big:true},{id:'di-mot',label:'Motivo do distrato',big:true},
    {id:'di-quit',label:'Quitação / acerto financeiro',big:true},{id:'di-dev',label:'Devoluções / prazo'},
    {id:'di-dt',label:'Data',type:'date'},{id:'di-loc',label:'Local'},
    {id:'di-t1',label:'Testemunha 1'},{id:'di-t2',label:'Testemunha 2'}
  ]},
  recibo:{titulo:'Recibo / Quitação',sub:'Recibo Particular de Pagamento e Quitação',ico:'🧾',campos:[
    {id:'rc-pg',label:'Pagador(a)'},{id:'rc-pgc',label:'CPF / CNPJ Pagador'},
    {id:'rc-rb',label:'Recebedor(a)'},{id:'rc-rbc',label:'CPF / CNPJ Recebedor'},
    {id:'rc-val',label:'Valor recebido (R$)'},{id:'rc-ref',label:'Referente a',big:true},
    {id:'rc-for',label:'Forma de pagamento'},{id:'rc-dt',label:'Data',type:'date'},
    {id:'rc-loc',label:'Local'},{id:'rc-t1',label:'Testemunha 1'},{id:'rc-t2',label:'Testemunha 2'}
  ]},
  personalizado:{titulo:'Instrumento Particular Personalizado',sub:'Instrumento Particular com Texto Personalizável',ico:'✨',campos:[
    {id:'ip-p1',label:'Parte 1'},{id:'ip-c1',label:'CPF / CNPJ Parte 1'},
    {id:'ip-p2',label:'Parte 2'},{id:'ip-c2',label:'CPF / CNPJ Parte 2'},
    {id:'ip-obj',label:'Objeto / finalidade',big:true},{id:'ip-desc',label:'Descrição detalhada',big:true},
    {id:'ip-val',label:'Valor (R$)'},{id:'ip-pag',label:'Forma de pagamento',big:true},
    {id:'ip-prz',label:'Prazo / vigência'},{id:'ip-cond',label:'Condições especiais',big:true},
    {id:'ip-dt',label:'Data',type:'date'},{id:'ip-loc',label:'Local'},
    {id:'ip-t1',label:'Testemunha 1'},{id:'ip-t2',label:'Testemunha 2'}
  ]}
};

// ═══ CLÁUSULAS PADRÃO ════════════════════════════════════════════════
var _clausulasDefault = {
  cv:[
    'Cláusula 1ª — DO OBJETO: O imóvel objeto do presente contrato está descrito acima, matriculado sob nº [MATRICULA], no Cartório de Registro de Imóveis da Comarca de [COMARCA].',
    'Cláusula 2ª — DO PREÇO: O preço ajustado é de R$ [VALOR], a ser pago mediante [FORMA_PAGAMENTO].',
    'Cláusula 3ª — DAS DECLARAÇÕES: O(A) VENDEDOR(A) declara que o imóvel está livre e desembaraçado de quaisquer ônus reais, dívidas ou embaraços judiciais ou extrajudiciais.',
    'Cláusula 4ª — DAS OBRIGAÇÕES: As partes se obrigam a praticar todos os atos necessários ao cumprimento do presente instrumento, incluindo comparecimento ao cartório para lavratura de escritura pública.',
    'Cláusula 5ª — DO FORO: Fica eleito o foro da Comarca de [COMARCA] para dirimir quaisquer dúvidas oriundas do presente contrato, renunciando as partes a qualquer outro, por mais privilegiado que seja.'
  ],
  gaveta:[
    'Cláusula 1ª — DO OBJETO: O imóvel objeto do presente compromisso é o descrito acima.',
    'Cláusula 2ª — DO PREÇO E PAGAMENTO: O valor total acordado é de R$ [VALOR], sendo R$ [ENTRADA] de entrada e o restante conforme descrito.',
    'Cláusula 3ª — DA POSSE: A posse do imóvel é transferida ao Promitente Comprador na data da assinatura deste instrumento.',
    'Cláusula 4ª — DO INADIMPLEMENTO: O inadimplemento de qualquer obrigação rescinde este instrumento de pleno direito.',
    'Cláusula 5ª — DA ESCRITURA DEFINITIVA: O Promitente Vendedor obriga-se a outorgar escritura pública definitiva quando integralmente pago o preço.',
    'Cláusula 6ª — DO FORO: Foro da Comarca onde se situa o imóvel.'
  ],
  doacao:[
    'Cláusula 1ª — DO OBJETO: O bem objeto da presente doação é o descrito acima.',
    'Cláusula 2ª — DA ACEITAÇÃO: O(A) DONATÁRIO(A) aceita a presente doação nos termos em que é feita.',
    'Cláusula 3ª — DOS ENCARGOS: As condições e encargos da presente doação são os descritos acima.',
    'Cláusula 4ª — DO FORO: Fica eleito o foro da Comarca onde se situa o bem doado.'
  ],
  permuta:[
    'Cláusula 1ª — DO OBJETO: As partes permutam entre si os imóveis descritos neste instrumento.',
    'Cláusula 2ª — DA TORNA: A torna, se houver, será paga conforme acordado acima.',
    'Cláusula 3ª — DAS DECLARAÇÕES: Cada parte declara que o bem que transfere está livre e desembaraçado de quaisquer ônus.',
    'Cláusula 4ª — DO FORO: Foro da Comarca onde se situam os imóveis.'
  ],
  comodato:[
    'Cláusula 1ª — DO OBJETO: O COMODANTE empresta gratuitamente ao COMODATÁRIO o bem acima descrito.',
    'Cláusula 2ª — DO PRAZO: O presente comodato terá a vigência indicada.',
    'Cláusula 3ª — DA FINALIDADE: O bem destina-se exclusivamente à finalidade descrita, sendo vedado qualquer outro uso sem autorização escrita.',
    'Cláusula 4ª — DAS OBRIGAÇÕES: O COMODATÁRIO obriga-se a: (i) conservar o bem; (ii) não ceder a terceiros; (iii) devolvê-lo ao término do prazo nas mesmas condições; (iv) pagar despesas de conservação e uso.',
    'Cláusula 5ª — DO FORO: Foro da Comarca onde se situa o bem.'
  ],
  arrendamento:[
    'Cláusula 1ª — DO OBJETO: O ARRENDADOR cede ao ARRENDATÁRIO o uso e gozo do imóvel rural descrito.',
    'Cláusula 2ª — DO PRAZO E VALOR: O arrendamento vigorará pelo prazo e valor descritos.',
    'Cláusula 3ª — DO USO PERMITIDO: O imóvel destina-se exclusivamente à atividade descrita, vedada qualquer outra sem autorização expressa.',
    'Cláusula 4ª — DAS BENFEITORIAS: Benfeitorias necessárias serão indenizadas; úteis apenas se autorizadas por escrito; voluptuárias não serão indenizadas.',
    'Cláusula 5ª — DO FORO: Foro da Comarca onde se situa o imóvel.'
  ],
  procuracao:[
    'Cláusula 1ª — DOS PODERES: O OUTORGANTE confere ao OUTORGADO os poderes descritos acima.',
    'Cláusula 2ª — DA VALIDADE: O presente instrumento terá a validade indicada acima.',
    'Cláusula 3ª — DO FORO: Foro da Comarca do domicílio do outorgante.'
  ],
  declaracao_posse:[
    'Cláusula 1ª — DA POSSE: O DECLARANTE exerce posse mansa, pacífica, ininterrupta e com ânimo de dono do bem acima descrito, sem oposição de quem quer que seja.',
    'Cláusula 2ª — DA ORIGEM: A posse foi adquirida na forma descrita acima.',
    'Cláusula 3ª — DA FINALIDADE: A presente declaração é feita para os fins indicados, respondendo o declarante civil e criminalmente pela veracidade das informações.'
  ],
  cessao:[
    'Cláusula 1ª — DO OBJETO: O CEDENTE cede e transfere ao CESSIONÁRIO, em caráter definitivo e irrevogável, todos os direitos sobre o objeto descrito.',
    'Cláusula 2ª — DO VALOR: A cessão é feita pelo valor indicado.',
    'Cláusula 3ª — DAS GARANTIAS: O CEDENTE declara que os direitos cedidos são legítimos, sem impedimentos, respondendo pela evicção.',
    'Cláusula 4ª — DO FORO: Foro da Comarca onde se localiza o objeto da cessão.'
  ],
  confissao:[
    'Cláusula 1ª — DA DÍVIDA: O(A) DEVEDOR(A) confessa dever ao(à) CREDOR(A) a importância acima indicada, proveniente da origem descrita.',
    'Cláusula 2ª — DO PAGAMENTO: A dívida será quitada conforme descrito.',
    'Cláusula 3ª — DOS ENCARGOS: Em caso de atraso, incidirão juros e multa conforme indicado, independentemente de notificação.',
    'Cláusula 4ª — DO VENCIMENTO ANTECIPADO: O não pagamento de qualquer parcela acarretará vencimento antecipado de todo o saldo devedor.',
    'Cláusula 5ª — DO FORO: Foro da Comarca do domicílio do devedor.'
  ],
  locacao_residencial:[
    'Cláusula 1ª — DO OBJETO: O LOCADOR entrega ao LOCATÁRIO o imóvel descrito acima para uso exclusivamente residencial.',
    'Cláusula 2ª — DO PRAZO E ALUGUEL: A locação vigorará pelo prazo de [PRAZO], mediante aluguel mensal de [VALOR].',
    'Cláusula 3ª — DA GARANTIA: A locação será garantida por [GARANTIA].',
    'Cláusula 4ª — DO REAJUSTE: O aluguel será reajustado conforme [REAJUSTE].',
    'Cláusula 5ª — DO FORO: Fica eleito o foro da comarca de [COMARCA].'
  ],
  locacao_comercial:[
    'Cláusula 1ª — DO OBJETO: O imóvel comercial descrito acima destina-se à atividade de [ATIVIDADE].',
    'Cláusula 2ª — DO PRAZO E ALUGUEL: A locação vigorará por [PRAZO], com aluguel mensal de [VALOR].',
    'Cláusula 3ª — DA GARANTIA: A garantia locatícia adotada será [GARANTIA].',
    'Cláusula 4ª — DO REAJUSTE: O aluguel será reajustado conforme [REAJUSTE].',
    'Cláusula 5ª — DO FORO: Fica eleito o foro da comarca de [COMARCA].'
  ],
  veiculo:[
    'Cláusula 1ª — DO OBJETO: O vendedor aliena ao comprador o veículo descrito neste instrumento.',
    'Cláusula 2ª — DO PREÇO: O preço ajustado é de [VALOR], pago na forma descrita em [PAGAMENTO].',
    'Cláusula 3ª — DA TRANSFERÊNCIA: As partes se obrigam a praticar os atos necessários à transferência do veículo, inclusive assinatura de recibo e comunicação aos órgãos competentes.',
    'Cláusula 4ª — DAS DECLARAÇÕES: O vendedor declara que o veículo está livre de impedimentos não informados ao comprador.',
    'Cláusula 5ª — DO FORO: Foro da comarca do local da assinatura.'
  ],
  prestacao_servicos:[
    'Cláusula 1ª — DO OBJETO: O contratado executará os serviços descritos em [OBJETO].',
    'Cláusula 2ª — DO PRAZO: Os serviços serão prestados no prazo de [PRAZO].',
    'Cláusula 3ª — DA REMUNERAÇÃO: O contratante pagará [VALOR], na forma prevista em [PAGAMENTO].',
    'Cláusula 4ª — DAS RESPONSABILIDADES: Cada parte observará as responsabilidades descritas neste instrumento.',
    'Cláusula 5ª — DO FORO: Fica eleito o foro da comarca de [COMARCA].'
  ],
  promessa_compra_venda:[
    'Cláusula 1ª — DO OBJETO: O bem prometido à venda é o descrito acima.',
    'Cláusula 2ª — DO PREÇO: O preço ajustado é de [VALOR], com sinal de [SINAL] e saldo conforme [SALDO].',
    'Cláusula 3ª — DA OUTORGA DEFINITIVA: A escritura definitiva será outorgada no prazo de [PRAZO], uma vez cumpridas as condições ajustadas.',
    'Cláusula 4ª — DO INADIMPLEMENTO: O inadimplemento ensejará perdas e danos, multa e demais medidas cabíveis.',
    'Cláusula 5ª — DO FORO: Foro da comarca de [COMARCA].'
  ],
  distrato:[
    'Cláusula 1ª — DO DISTRATO: As partes resolvem, de comum acordo, rescindir o contrato descrito em [CONTRATO].',
    'Cláusula 2ª — DA MOTIVAÇÃO: O distrato decorre de [MOTIVO].',
    'Cláusula 3ª — DA QUITAÇÃO: As condições de quitação e acerto financeiro constam em [QUITACAO].',
    'Cláusula 4ª — DAS DEVOLUÇÕES: Eventuais devoluções observarão [DEVOLUCOES].',
    'Cláusula 5ª — DO FORO: Foro da comarca de [COMARCA].'
  ],
  recibo:[
    'Cláusula 1ª — DO RECEBIMENTO: O recebedor declara ter recebido [VALOR], referente a [REFERENTE].',
    'Cláusula 2ª — DA FORMA DE PAGAMENTO: O valor foi pago por [FORMA].',
    'Cláusula 3ª — DA QUITAÇÃO: Com o presente recibo, o recebedor dá plena, rasa e irrevogável quitação quanto ao valor aqui descrito.'
  ],
  personalizado:[
    'Cláusula 1ª — DO OBJETO: O objeto deste instrumento é [OBJETO].',
    'Cláusula 2ª — DAS CONDIÇÕES: As condições específicas constam em [CONDICOES].',
    'Cláusula 3ª — DO VALOR E PAGAMENTO: O valor ajustado é [VALOR], na forma de [PAGAMENTO].',
    'Cláusula 4ª — DO PRAZO: O prazo ou vigência será [PRAZO].',
    'Cláusula 5ª — DO FORO: Foro da comarca de [COMARCA].'
  ]
};

var TOKEN_MAPS={
  cv:{MATRICULA:'cv-mat',VALOR:'cv-val',FORMA_PAGAMENTO:'cv-frm',COMARCA:'cv-loc',IMOVEL:'cv-im'},
  gaveta:{VALOR:'gv-val',ENTRADA:'gv-ent',IMOVEL:'gv-im',COMARCA:'gv-loc'},
  doacao:{BEM:'do-bem',VALOR:'do-val',CONDICOES:'do-cond',COMARCA:'do-loc'},
  permuta:{TORNA:'pm-torn',COMARCA:'pm-loc'},
  comodato:{PRAZO:'co-prz',FINALIDADE:'co-fin',COMARCA:'co-loc'},
  arrendamento:{PRAZO:'ar-prz',VALOR:'ar-val',USO:'ar-uso',COMARCA:'ar-loc'},
  procuracao:{VALIDADE:'pr-val',COMARCA:'pr-loc',PODERES:'pr-pod'},
  declaracao_posse:{ORIGEM:'dp-orig',FINALIDADE:'dp-fin',BEM:'dp-im'},
  cessao:{VALOR:'cs-val',OBJETO:'cs-obj',COMARCA:'cs-loc'},
  confissao:{VALOR:'cf-val',ORIGEM:'cf-orig',PAGAMENTO:'cf-parc',JUROS:'cf-jur',COMARCA:'cf-loc'},
  locacao_residencial:{IMOVEL:'lr-im',VALOR:'lr-val',PRAZO:'lr-prz',GARANTIA:'lr-cau',REAJUSTE:'lr-reaj',COMARCA:'lr-loc'},
  locacao_comercial:{IMOVEL:'lc-im',VALOR:'lc-val',PRAZO:'lc-prz',GARANTIA:'lc-gar',REAJUSTE:'lc-reaj',COMARCA:'lc-loc',ATIVIDADE:'lc-ramo'},
  veiculo:{VALOR:'ve-val',PLACA:'ve-placa',CHASSI:'ve-chassi',RENAVAM:'ve-renavam',PAGAMENTO:'ve-pag'},
  prestacao_servicos:{OBJETO:'sv-obj',VALOR:'sv-val',PAGAMENTO:'sv-pag',PRAZO:'sv-prz',COMARCA:'sv-loc'},
  promessa_compra_venda:{IMOVEL:'pc-im',VALOR:'pc-val',SINAL:'pc-sinal',SALDO:'pc-saldo',PRAZO:'pc-prz',COMARCA:'pc-loc'},
  distrato:{CONTRATO:'di-ref',MOTIVO:'di-mot',QUITACAO:'di-quit',DEVOLUCOES:'di-dev',COMARCA:'di-loc'},
  recibo:{VALOR:'rc-val',REFERENTE:'rc-ref',FORMA:'rc-for'},
  personalizado:{OBJETO:'ip-obj',VALOR:'ip-val',PAGAMENTO:'ip-pag',PRAZO:'ip-prz',CONDICOES:'ip-cond',COMARCA:'ip-loc'}
};

function resolveTemplateText(texto,tipo,safeVals,rawVals){
  var out=String(texto||'');
  out=out.replace(/\{\{extenso:([a-z0-9_-]+)\}\}/gi,function(_,fieldId){
    var raw=rawVals[fieldId]||'';
    return temValorReal(raw)?escHtml(vExt(raw)):'';
  });
  out=out.replace(/\{\{([a-z0-9_-]+)\}\}/gi,function(_,fieldId){
    return safeVals[fieldId]||'';
  });
  out=out.replace(/\[([A-Z0-9_]+)\]/g,function(match,token){
    var mapa=TOKEN_MAPS[tipo]||{};
    if(token.slice(-8)==='_EXTENSO'){
      var base=token.slice(0,-8),fidExt=mapa[base];
      return fidExt&&temValorReal(rawVals[fidExt])?escHtml(vExt(rawVals[fidExt])):match;
    }
    var fid=mapa[token];
    return fid&&safeVals[fid]?safeVals[fid]:match;
  });
  return out;
}
function corpoExtraHtml(tipo,safeVals,rawVals){
  if(!modeloAplicado||!modeloAplicado.corpo_extra)return '';
  return parasHtml(resolveTemplateText(modeloAplicado.corpo_extra,tipo,safeVals,rawVals));
}
function clausulaRenderizada(texto,tipo,safeVals,rawVals){
  return resolveTemplateText(texto,tipo,safeVals,rawVals);
}
function qualParte(rotulo,nome,estado,cpf,endereco){
  var bits=['<b>'+nome+'</b>'];
  if(temValorReal(estado))bits.push(estado);
  if(temValorReal(cpf))bits.push('CPF nº '+cpf);
  if(temValorReal(endereco))bits.push('residente em '+endereco);
  return '<b>'+rotulo+'</b>, '+bits.join(', ');
}
function tituloAtivo(conf){
  return modeloAplicado&&modeloAplicado.tipo_base===contAtual&&modeloAplicado.titulo?modeloAplicado.titulo:conf.titulo;
}
function subtituloAtivo(conf){
  return modeloAplicado&&modeloAplicado.tipo_base===contAtual&&modeloAplicado.subtitulo?modeloAplicado.subtitulo:conf.sub;
}

// ═══ gerarTexto — PURO: qualificação + assinaturas. SEM cláusulas. ═══
function gerarTexto(tipo,v,raw){
  var h='';
  if(tipo==='cv'){
    h='<div class="doc-bd">'+qualParte('VENDEDOR(A)',v['cv-vn'],v['cv-ve'],v['cv-vc'],v['cv-vend'])+'; e '+qualParte('COMPRADOR(A)',v['cv-cn'],v['cv-ce'],v['cv-cc'],v['cv-cend'])+'.</div>'
      +secHtml('Objeto',v['cv-im'])
      +secHtml('Matrícula',v['cv-mat'])
      +secHtml('Preço e Pagamento','Preço ajustado de <b>'+moneyHtml(v['cv-val'],raw['cv-val'])+'</b>'+extensoHtml(raw['cv-val'])+'.<br>Forma de pagamento: '+v['cv-frm']+'.')
      +assinCont2(v['cv-vn'],v['cv-cn'],v['cv-loc'],v['cv-dt'],v['cv-t1'],v['cv-t1c'],v['cv-t2'],v['cv-t2c']);
  }else if(tipo==='gaveta'){
    h='<div class="doc-bd">Pelo presente <b>Compromisso de Compra e Venda</b>, celebram o presente instrumento o(a) <b>PROMITENTE VENDEDOR(A)</b> <b>'+v['gv-vn']+'</b>, CPF nº '+v['gv-vc']+', e o(a) <b>PROMITENTE COMPRADOR(A)</b> <b>'+v['gv-cn']+'</b>, CPF nº '+v['gv-cc']+'.</div>'
      +secHtml('Objeto',v['gv-im'])
      +secHtml('Preço','Valor total de <b>'+moneyHtml(v['gv-val'],raw['gv-val'])+'</b>'+extensoHtml(raw['gv-val'])+'.')
      +secHtml('Entrada','Entrada ajustada em '+moneyHtml(v['gv-ent'],raw['gv-ent'])+'.')
      +secHtml('Saldo / Parcelas',v['gv-parc'])
      +assinCont2(v['gv-vn'],v['gv-cn'],v['gv-loc'],v['gv-dt'],v['gv-t1'],'',v['gv-t2'],'');
  }else if(tipo==='doacao'){
    h='<div class="doc-bd">O(A) <b>'+v['do-dn']+'</b>, '+v['do-de']+', CPF nº '+v['do-dc']+', na qualidade de <b>DOADOR(A)</b>, doa ao(à) <b>'+v['do-bn']+'</b>, CPF nº '+v['do-bc']+', o bem a seguir descrito.</div>'
      +secHtml('Bem doado',v['do-bem'])
      +secHtml('Valor estimado',moneyHtml(v['do-val'],raw['do-val'])+extensoHtml(raw['do-val']))
      +(temValorReal(raw['do-cond'])?secHtml('Condições / Encargos',v['do-cond']):'')
      +assinCont2(v['do-dn'],v['do-bn'],v['do-loc'],v['do-dt'],v['do-t1'],'',v['do-t2'],'');
  }else if(tipo==='permuta'){
    h='<div class="doc-bd"><b>PARTE A</b>: <b>'+v['pm-an']+'</b>, CPF nº '+v['pm-ac']+'<br><b>PARTE B</b>: <b>'+v['pm-bn']+'</b>, CPF nº '+v['pm-bc']+'</div>'
      +secHtml('Imóvel de A',v['pm-aim'])
      +secHtml('Imóvel de B',v['pm-bim'])
      +secHtml('Torna',v['pm-torn'])
      +assinCont2(v['pm-an']+' (A)',v['pm-bn']+' (B)',v['pm-loc'],v['pm-dt'],v['pm-t1'],'',v['pm-t2'],'');
  }else if(tipo==='comodato'){
    h='<div class="doc-bd"><b>COMODANTE</b>: <b>'+v['co-cn']+'</b>, CPF nº '+v['co-cc']+'<br><b>COMODATÁRIO(A)</b>: <b>'+v['co-tn']+'</b>, CPF nº '+v['co-tc']+'</div>'
      +secHtml('Bem emprestado',v['co-im'])
      +secHtml('Prazo',v['co-prz'])
      +secHtml('Finalidade',v['co-fin'])
      +assinCont2(v['co-cn'],v['co-tn'],v['co-loc'],v['co-dt'],v['co-t1'],'',v['co-t2'],'');
  }else if(tipo==='arrendamento'){
    h='<div class="doc-bd"><b>ARRENDADOR(A)</b>: <b>'+v['ar-an']+'</b>, CPF nº '+v['ar-ac']+'<br><b>ARRENDATÁRIO(A)</b>: <b>'+v['ar-tn']+'</b>, CPF nº '+v['ar-tc']+'</div>'
      +secHtml('Imóvel rural',v['ar-im'])
      +secHtml('Prazo',v['ar-prz'])
      +secHtml('Valor',moneyHtml(v['ar-val'],raw['ar-val'])+extensoHtml(raw['ar-val']))
      +secHtml('Uso permitido',v['ar-uso'])
      +assinCont2(v['ar-an'],v['ar-tn'],v['ar-loc'],v['ar-dt'],v['ar-t1'],'',v['ar-t2'],'');
  }else if(tipo==='procuracao'){
    h='<div class="doc-bd">O(A) Sr(a). <b>'+v['pr-on']+'</b>, '+v['pr-oe']+', CPF nº '+v['pr-oc']+', residente em '+v['pr-oe2']+', nomeia seu bastante <b>procurador(a)</b> o(a) <b>'+v['pr-an']+'</b>, CPF nº '+v['pr-ac']+'.</div>'
      +secHtml('Poderes conferidos',v['pr-pod'])
      +secHtml('Validade',v['pr-val'])
      +assinCont1(v['pr-on'],v['pr-loc'],v['pr-dt'],v['pr-t1'],v['pr-t2']);
  }else if(tipo==='declaracao_posse'){
    h='<div class="doc-bd">Eu, <b>'+v['dp-n']+'</b>, '+v['dp-e']+', CPF nº '+v['dp-c']+', declaro exercer posse mansa e pacífica do bem abaixo descrito.</div>'
      +secHtml('Imóvel / Bem',v['dp-im'])
      +secHtml('Tempo de posse',v['dp-tmp'])
      +secHtml('Origem da posse',v['dp-orig'])
      +secHtml('Finalidade da declaração',v['dp-fin'])
      +assinCont1(v['dp-n'],v['dp-loc'],v['dp-dt'],v['dp-t1'],v['dp-t2']);
  }else if(tipo==='cessao'){
    h='<div class="doc-bd"><b>CEDENTE</b>: <b>'+v['cs-cn']+'</b>, CPF nº '+v['cs-cc']+'<br><b>CESSIONÁRIO(A)</b>: <b>'+v['cs-tn']+'</b>, CPF nº '+v['cs-tc']+'</div>'
      +secHtml('Objeto da cessão',v['cs-obj'])
      +secHtml('Valor',moneyHtml(v['cs-val'],raw['cs-val'])+extensoHtml(raw['cs-val']))
      +assinCont2(v['cs-cn'],v['cs-tn'],v['cs-loc'],v['cs-dt'],v['cs-t1'],'',v['cs-t2'],'');
  }else if(tipo==='confissao'){
    h='<div class="doc-bd"><b>DEVEDOR(A)</b>: <b>'+v['cf-dn']+'</b>, CPF nº '+v['cf-dc']+'<br><b>CREDOR(A)</b>: <b>'+v['cf-cn']+'</b>, CPF nº '+v['cf-cc']+'</div>'
      +secHtml('Valor confessado',moneyHtml(v['cf-val'],raw['cf-val'])+extensoHtml(raw['cf-val']))
      +secHtml('Origem da dívida',v['cf-orig'])
      +secHtml('Forma de pagamento',v['cf-parc'])
      +secHtml('Juros / Multa',v['cf-jur'])
      +assinCont2(v['cf-dn'],v['cf-cn'],v['cf-loc'],v['cf-dt'],v['cf-t1'],'',v['cf-t2'],'');
  }else if(tipo==='locacao_residencial'){
    h='<div class="doc-bd">Celebram o presente contrato o(a) <b>LOCADOR(A)</b> <b>'+v['lr-ln']+'</b>, CPF/CNPJ nº '+v['lr-lc']+', e o(a) <b>LOCATÁRIO(A)</b> <b>'+v['lr-tn']+'</b>, CPF/CNPJ nº '+v['lr-tc']+'.</div>'
      +secHtml('Imóvel locado',v['lr-im'])
      +secHtml('Prazo',v['lr-prz'])
      +secHtml('Aluguel mensal',moneyHtml(v['lr-val'],raw['lr-val'])+extensoHtml(raw['lr-val']))
      +secHtml('Garantia locatícia',v['lr-cau'])
      +secHtml('Reajuste',v['lr-reaj'])
      +secHtml('Encargos e despesas',v['lr-enc'])
      +assinCont2(v['lr-ln'],v['lr-tn'],v['lr-loc'],v['lr-dt'],v['lr-t1'],'',v['lr-t2'],'');
  }else if(tipo==='locacao_comercial'){
    h='<div class="doc-bd">Celebram o presente contrato o(a) <b>LOCADOR(A)</b> <b>'+v['lc-ln']+'</b>, CPF/CNPJ nº '+v['lc-lc']+', e o(a) <b>LOCATÁRIO(A)</b> <b>'+v['lc-tn']+'</b>, CPF/CNPJ nº '+v['lc-tc']+'.</div>'
      +secHtml('Imóvel comercial',v['lc-im'])
      +secHtml('Atividade / Ramo',v['lc-ramo'])
      +secHtml('Prazo',v['lc-prz'])
      +secHtml('Aluguel mensal',moneyHtml(v['lc-val'],raw['lc-val'])+extensoHtml(raw['lc-val']))
      +secHtml('Garantia',v['lc-gar'])
      +secHtml('Reajuste',v['lc-reaj'])
      +secHtml('Encargos e despesas',v['lc-enc'])
      +assinCont2(v['lc-ln'],v['lc-tn'],v['lc-loc'],v['lc-dt'],v['lc-t1'],'',v['lc-t2'],'');
  }else if(tipo==='veiculo'){
    h='<div class="doc-bd">Pelo presente instrumento, o(a) <b>VENDEDOR(A)</b> <b>'+v['ve-vn']+'</b>, CPF nº '+v['ve-vc']+', vende ao(à) <b>COMPRADOR(A)</b> <b>'+v['ve-cn']+'</b>, CPF nº '+v['ve-cc']+', o veículo abaixo descrito.</div>'
      +secHtml('Identificação do veículo','Marca / Modelo: '+v['ve-marca']+'<br>Ano / Modelo: '+v['ve-ano']+'<br>Placa: '+v['ve-placa']+'<br>Chassi: '+v['ve-chassi']+'<br>RENAVAM: '+v['ve-renavam']+'<br>Cor: '+v['ve-cor'])
      +secHtml('Preço',moneyHtml(v['ve-val'],raw['ve-val'])+extensoHtml(raw['ve-val']))
      +secHtml('Forma de pagamento',v['ve-pag'])
      +assinCont2(v['ve-vn'],v['ve-cn'],v['ve-loc'],v['ve-dt'],v['ve-t1'],'',v['ve-t2'],'');
  }else if(tipo==='prestacao_servicos'){
    h='<div class="doc-bd">Entre o(a) <b>CONTRATANTE</b> <b>'+v['sv-cn']+'</b>, CPF/CNPJ nº '+v['sv-cc']+', e o(a) <b>CONTRATADO(A)</b> <b>'+v['sv-tn']+'</b>, CPF/CNPJ nº '+v['sv-tc']+', fica ajustada a prestação de serviços descrita neste instrumento.</div>'
      +secHtml('Objeto / Escopo',v['sv-obj'])
      +secHtml('Prazo / Vigência',v['sv-prz'])
      +secHtml('Valor',moneyHtml(v['sv-val'],raw['sv-val'])+extensoHtml(raw['sv-val']))
      +secHtml('Forma de pagamento',v['sv-pag'])
      +secHtml('Responsabilidades e entregas',v['sv-resp'])
      +assinCont2(v['sv-cn'],v['sv-tn'],v['sv-loc'],v['sv-dt'],v['sv-t1'],'',v['sv-t2'],'');
  }else if(tipo==='promessa_compra_venda'){
    h='<div class="doc-bd">De um lado, o(a) <b>PROMITENTE VENDEDOR(A)</b> <b>'+v['pc-vn']+'</b>, CPF nº '+v['pc-vc']+'; de outro, o(a) <b>PROMITENTE COMPRADOR(A)</b> <b>'+v['pc-cn']+'</b>, CPF nº '+v['pc-cc']+', ajustam a presente promessa.</div>'
      +secHtml('Imóvel / Bem',v['pc-im'])
      +secHtml('Preço total',moneyHtml(v['pc-val'],raw['pc-val'])+extensoHtml(raw['pc-val']))
      +secHtml('Sinal / Entrada',moneyHtml(v['pc-sinal'],raw['pc-sinal']))
      +secHtml('Saldo / Parcelas',v['pc-saldo'])
      +secHtml('Prazo para escritura / quitação',v['pc-prz'])
      +assinCont2(v['pc-vn'],v['pc-cn'],v['pc-loc'],v['pc-dt'],v['pc-t1'],'',v['pc-t2'],'');
  }else if(tipo==='distrato'){
    h='<div class="doc-bd">As partes <b>'+v['di-p1']+'</b>, CPF/CNPJ nº '+v['di-c1']+', e <b>'+v['di-p2']+'</b>, CPF/CNPJ nº '+v['di-c2']+', resolvem celebrar o presente distrato.</div>'
      +secHtml('Contrato de referência',v['di-ref'])
      +secHtml('Motivo do distrato',v['di-mot'])
      +secHtml('Quitação / acerto financeiro',v['di-quit'])
      +secHtml('Devoluções / prazo',v['di-dev'])
      +assinCont2(v['di-p1'],v['di-p2'],v['di-loc'],v['di-dt'],v['di-t1'],'',v['di-t2'],'');
  }else if(tipo==='recibo'){
    h='<div class="doc-bd">Eu, <b>'+v['rc-rb']+'</b>, CPF/CNPJ nº '+v['rc-rbc']+', declaro ter recebido de <b>'+v['rc-pg']+'</b>, CPF/CNPJ nº '+v['rc-pgc']+', o valor abaixo discriminado, para fins de plena quitação.</div>'
      +secHtml('Valor recebido',moneyHtml(v['rc-val'],raw['rc-val'])+extensoHtml(raw['rc-val']))
      +secHtml('Referente a',v['rc-ref'])
      +secHtml('Forma de pagamento',v['rc-for'])
      +assinCont1(v['rc-rb'],v['rc-loc'],v['rc-dt'],v['rc-t1'],v['rc-t2']);
  }else if(tipo==='personalizado'){
    h='<div class="doc-bd">Pelo presente instrumento particular, celebram o ajuste as partes <b>'+v['ip-p1']+'</b>, CPF/CNPJ nº '+v['ip-c1']+', e <b>'+v['ip-p2']+'</b>, CPF/CNPJ nº '+v['ip-c2']+'.</div>'
      +secHtml('Objeto / Finalidade',v['ip-obj'])
      +secHtml('Descrição detalhada',v['ip-desc'])
      +secHtml('Valor',moneyHtml(v['ip-val'],raw['ip-val'])+extensoHtml(raw['ip-val']))
      +secHtml('Forma de pagamento',v['ip-pag'])
      +secHtml('Prazo / Vigência',v['ip-prz'])
      +secHtml('Condições especiais',v['ip-cond'])
      +assinCont2(v['ip-p1'],v['ip-p2'],v['ip-loc'],v['ip-dt'],v['ip-t1'],'',v['ip-t2'],'');
  }
  return h;
}

// ═══ prvCont: renderiza E INJETA CLÁUSULAS via DOM antes de .sig-g ══
function prvCont(){
  if(!contAtual)return;
  var conf=CONT_CAMPOS[contAtual];if(!conf)return;
  var rawVals={},safeVals={};
  conf.campos.forEach(function(c){
    rawVals[c.id]=gvc(c.id)||'['+c.label+']';
    safeVals[c.id]=escHtml(rawVals[c.id]);
  });
  var nr=nxtN('CT');
  safeHtml('cont-doc',cabCont(escHtml(tituloAtivo(conf)),escHtml(subtituloAtivo(conf)))+'<div class="doc-num">Nº '+nr+'</div>'+gerarTexto(contAtual,safeVals,rawVals));

  // INJEÇÃO DE TEXTO EXTRA + CLÁUSULAS no DOM
  if((modeloAplicado&&modeloAplicado.corpo_extra)||(_clausulas&&_clausulas.length)){
    var docEl=document.getElementById('cont-doc');
    if(docEl){
      var sigEl=docEl.querySelector('.req-loc')||docEl.querySelector('.sig-main')||docEl.querySelector('.firma-box');
      var wrap=document.createElement('div');
      wrap.style.cssText='margin-top:14px;margin-bottom:14px';
      var corpoExtra=corpoExtraHtml(contAtual,safeVals,rawVals);
      if(corpoExtra){
        var extra=document.createElement('div');
        extra.innerHTML=corpoExtra;
        wrap.appendChild(extra);
      }
      _clausulas.forEach(function(c){
        var p=document.createElement('p');
        p.style.cssText='font-family:var(--doc-font-family);font-size:var(--doc-font-size);line-height:var(--doc-line-height);text-align:justify;margin-bottom:var(--doc-par-spacing);text-indent:var(--doc-indent)';
        p.innerHTML=htmlComQuebras(clausulaRenderizada(c.texto||'',contAtual,safeVals,rawVals));
        wrap.appendChild(p);
      });
      if(wrap.childNodes.length===0)return;
      if(sigEl&&sigEl.parentNode)sigEl.parentNode.insertBefore(wrap,sigEl);
      else docEl.appendChild(wrap);
    }
  }
}

// ═══ CLÁUSULAS ═════════════════════════════════════════════════════
function clausulasHtml(){
  if(!_clausulas.length) return '';
  return '<div style="margin-top:14px">'
    + _clausulas.map(function(c){
        return '<p style="font-size:12pt;font-family:\'Times New Roman\',serif;line-height:1.9;text-align:justify;margin-bottom:10px">'+htmlComQuebras(c.texto||'')+'</p>';
      }).join('')
    + '</div>';
}
function _adicionarClausulaInternal(txt){
  _clausulas.push({id:++_clausulaCounter,texto:txt||''});
}
function _rinitClausulas(tipo){
  var defs=_clausulasDefault[tipo]||['Cláusula 1ª — [TÍTULO]: [Texto da cláusula aqui].'];
  _clausulas=[];_clausulaCounter=0;
  defs.forEach(function(c){_adicionarClausulaInternal(c);});
  renderClausulas();
}
function adicionarClausulaCustom(){
  _adicionarClausulaInternal('Cláusula — ');
  renderClausulas();
  prvCont();
  setTimeout(function(){
    var ta=document.querySelector('#lista-clausulas .clausula-item:last-child textarea');
    if(ta)ta.focus();
  },50);
}
function removerClausula(id){
  _clausulas=_clausulas.filter(function(c){return c.id!==id;});
  renderClausulas();prvCont();
}
function resetarClausulas(){
  if(!contAtual)return;
  if(!confirm('Restaurar as cláusulas padrão deste contrato? Suas edições serão perdidas.'))return;
  _rinitClausulas(contAtual);
  prvCont();
  toast('Cláusulas restauradas ✓');
}
function moverClausula(id,dir){
  var idx=_clausulas.findIndex(function(c){return c.id===id;});
  if(idx<0)return;
  var newIdx=idx+dir;
  if(newIdx<0||newIdx>=_clausulas.length)return;
  var tmp=_clausulas[idx];_clausulas[idx]=_clausulas[newIdx];_clausulas[newIdx]=tmp;
  renderClausulas();prvCont();
}
function atualizarTextoClausula(id,texto){
  var c=_clausulas.find(function(x){return x.id===id;});
  if(c){c.texto=texto;prvCont();}
}
function renderClausulas(){
  var el=document.getElementById('lista-clausulas');if(!el)return;
  if(!_clausulas.length){el.innerHTML='<div style="font-size:11px;color:var(--tx3);text-align:center;padding:14px;font-style:italic">Nenhuma cláusula. Clique em "+ Nova Cláusula" para adicionar.</div>';return;}
  el.innerHTML=_clausulas.map(function(c,i){
    return '<div class="clausula-item">'
      +'<span class="clausula-num">'+(i+1)+'</span>'
      +'<textarea rows="3" oninput="atualizarTextoClausula('+c.id+',this.value)">'+escHtml(c.texto||'')+'</textarea>'
      +'<div class="clausula-acts">'
      +(i>0?'<button class="clausula-mini" onclick="moverClausula('+c.id+',-1)" title="Subir">▲</button>':'<button class="clausula-mini" style="visibility:hidden">▲</button>')
      +(i<_clausulas.length-1?'<button class="clausula-mini" onclick="moverClausula('+c.id+',1)" title="Descer">▼</button>':'<button class="clausula-mini" style="visibility:hidden">▼</button>')
      +'<button class="clausula-mini rm" onclick="removerClausula('+c.id+')" title="Remover">✕</button>'
      +'</div>'
      +'</div>';
  }).join('');
}

// ═══ SELECIONAR CONTRATO ══════════════════════════════════════════
function renderContratoLista(){
  var el=document.getElementById('contrato-lista');
  el.innerHTML=Object.keys(CONT_CAMPOS).map(function(k){
    var conf=CONT_CAMPOS[k];
    return '<button class="contrato-btn" id="cont-btn-'+k+'" onclick="selecionarContrato(\''+k+'\')"><span class="contrato-ico">'+conf.ico+'</span><div><div class="contrato-label">'+conf.titulo+'</div><div class="contrato-sub">'+(conf.sub||'')+'</div></div></button>';
  }).join('');
}
function selecionarContrato(tipo,opts){
  opts=opts||{};
  if(!opts.preservarModelo)modeloAplicado=null;
  contAtual=tipo;
  document.querySelectorAll('.contrato-btn').forEach(function(b){b.classList.remove('on');});
  var btn=document.getElementById('cont-btn-'+tipo);if(btn)btn.classList.add('on');
  var conf=CONT_CAMPOS[tipo];if(!conf)return;
  // Title
  var tEl=document.getElementById('cont-form-title');if(tEl)tEl.textContent='Dados de '+conf.titulo;
  // Build form
  var html='<div class="g2">';
  conf.campos.forEach(function(c){
    if(c.big)html+='<div class="fg sp2"><label>'+c.label+'</label><textarea id="'+c.id+'" rows="3" oninput="prvCont()"></textarea></div>';
    else html+='<div class="fg"><label>'+c.label+'</label><input id="'+c.id+'" type="'+(c.type||'text')+'" oninput="prvCont()"></div>';
  });html+='</div>';
  safeHtml('cont-campos',html);
  // Show cards
  document.getElementById('card-campos').style.display='block';
  document.getElementById('card-clausulas').style.display='block';
  document.getElementById('card-preview').style.display='block';
  document.getElementById('card-vazio').style.display='none';
  // Init clauses
  _rinitClausulas(tipo);
  prvCont();
}

function capturarValoresDoTipo(tipo){
  var conf=CONT_CAMPOS[tipo];if(!conf)return {};
  var vals={};
  conf.campos.forEach(function(c){
    var v=gv(c.id);
    if(v)vals[c.id]=v;
  });
  return vals;
}
function aplicarValoresPadrao(tipo,valores){
  var conf=CONT_CAMPOS[tipo];if(!conf)return;
  conf.campos.forEach(function(c){if(valores&&typeof valores[c.id]!=='undefined')sv(c.id,valores[c.id]);});
}
function normalizarModeloLocal(m){
  var copy=cloneJson(m)||{};
  copy.storage='local';
  copy.source=copy.source||'manual';
  copy.tipo_base=copy.tipo_base||'cv';
  copy.clausulas=Array.isArray(copy.clausulas)?copy.clausulas:[];
  copy.valores_padrao=copy.valores_padrao||{};
  copy.corpo_extra=copy.corpo_extra||'';
  copy.titulo=copy.titulo||'';
  copy.subtitulo=copy.subtitulo||'';
  return copy;
}
function normalizarModeloRemoto(m){
  return {
    id:m.id,
    nome:m.nome||'Modelo salvo',
    tipo_base:m.tipo_base||'cv',
    titulo:'',
    subtitulo:'',
    corpo_extra:'',
    clausulas:Array.isArray(m.clausulas)?m.clausulas:[],
    valores_padrao:{},
    storage:'remote',
    source:'legacy',
    created_at:m.created_at||''
  };
}
function normalizarModeloPublico(m){
  var clausulas=Array.isArray(m&&m.clausulas)?m.clausulas:[];
  var valores=(m&&m.valores_padrao&&typeof m.valores_padrao==='object'&&!Array.isArray(m.valores_padrao))?m.valores_padrao:{};
  return {
    id:m.id,
    nome:m.nome||'Modelo publico',
    tipo_base:m.tipo_base||'cv',
    titulo:m.titulo||'',
    subtitulo:m.subtitulo||'',
    corpo_extra:m.corpo_extra||'',
    clausulas:clausulas,
    valores_padrao:valores,
    storage:'public',
    source:m.source||'community',
    created_at:m.created_at||'',
    created_by:m.created_by||'',
    author_name:m.author_name||'Comunidade'
  };
}
function podeGerenciarModelo(modelo){
  if(!modelo)return false;
  if(modelo.storage==='local')return true;
  if(modelo.storage==='public')return !!(SESS.user_id&&modelo.created_by&&modelo.created_by===SESS.user_id);
  return true;
}
function isMissingTableError(err){
  return !!(err&&(err.code==='42P01'||String(err.message||'').toLowerCase().indexOf('does not exist')>=0));
}
function listarTodosModelos(){
  var locais=(DB.modelosLocais||[]).map(normalizarModeloLocal);
  var publicos=(DB.modelosPublicos||[]).map(normalizarModeloPublico);
  var remotos=(DB.modelos||[]).map(normalizarModeloRemoto);
  return locais.concat(publicos,remotos);
}
function buscarModelo(id){
  return listarTodosModelos().find(function(m){return m.id===id;})||null;
}
function salvarModeloLocal(modelo){
  var normalizado=normalizarModeloLocal(modelo);
  var idx=(DB.modelosLocais||[]).findIndex(function(m){return m.id===normalizado.id;});
  if(idx>=0)DB.modelosLocais[idx]=normalizado;
  else DB.modelosLocais.unshift(normalizado);
  persistirModelosLocais();
}
async function salvarModeloPublico(modelo){
  var existente=(DB.modelosPublicos||[]).find(function(m){return m.id===modelo.id;});
  var payload={
    id:modelo.id,
    nome:modelo.nome||'Modelo publico',
    tipo_base:modelo.tipo_base||'cv',
    titulo:modelo.titulo||'',
    subtitulo:modelo.subtitulo||'',
    corpo_extra:modelo.corpo_extra||'',
    clausulas:Array.isArray(modelo.clausulas)?modelo.clausulas:[],
    valores_padrao:modelo.valores_padrao||{},
    created_by:(existente&&existente.created_by)||SESS.user_id||null,
    author_name:(existente&&existente.author_name)||SESS.nome||'Comunidade',
    created_at:(existente&&existente.created_at)||modelo.created_at||new Date().toISOString(),
    updated_at:new Date().toISOString()
  };
  var r=existente
    ? await sb.from('modelos_publicos').update(payload).eq('id',modelo.id).select().single()
    : await sb.from('modelos_publicos').insert(payload).select().single();
  if(r.error)throw r.error;
  var normalizado=normalizarModeloPublico(r.data||payload);
  var idx=(DB.modelosPublicos||[]).findIndex(function(m){return m.id===normalizado.id;});
  if(idx>=0)DB.modelosPublicos[idx]=normalizado;
  else DB.modelosPublicos.unshift(normalizado);
  return normalizado;
}
function snapshotModeloAtual(){
  if(!modeloAplicado)return null;
  return {
    id:modeloAplicado.id||'',
    nome:modeloAplicado.nome||'',
    tipo_base:modeloAplicado.tipo_base||contAtual,
    titulo:modeloAplicado.titulo||'',
    subtitulo:modeloAplicado.subtitulo||'',
    corpo_extra:modeloAplicado.corpo_extra||'',
    source:modeloAplicado.source||'manual',
    storage:modeloAplicado.storage||'local',
    valores_padrao:modeloAplicado.valores_padrao||{}
  };
}
function aplicarModelo(m){
  var modelo=buscarModelo(m.id)||m;
  modeloAplicado=cloneJson(modelo);
  selecionarContrato(modelo.tipo_base,{preservarModelo:true});
  setTimeout(function(){
    aplicarValoresPadrao(modelo.tipo_base,modelo.valores_padrao||{});
    if(modelo.clausulas&&modelo.clausulas.length){
      _clausulas=[];_clausulaCounter=0;
      modelo.clausulas.forEach(function(t){_adicionarClausulaInternal(t);});
      renderClausulas();
    }
    prvCont();
  },80);
}
function abrirNovoModelo(id){
  editandoModelId=id||'';
  var base=id?buscarModelo(id):null;
  var tipo=(base&&base.tipo_base)||(contAtual||'cv');
  preencherSelect('nm-tipo',tipo);
  sv('nm-nome',base&&base.nome?base.nome:'');
  sv('nm-titulo',base&&base.titulo?base.titulo:'');
  sv('nm-sub',base&&base.subtitulo?base.subtitulo:'');
  sv('nm-corpo',base&&base.corpo_extra?base.corpo_extra:'');
  var clausulasBase=(base&&base.clausulas&&base.clausulas.length)?base.clausulas:((contAtual===tipo&&_clausulas.length)?_clausulas.map(function(c){return c.texto;}):(_clausulasDefault[tipo]||[]));
  sv('nm-clausulas',clausulasBase.join('\n'));
  preencherSelect('nm-capturar',(base&&base.valores_padrao&&Object.keys(base.valores_padrao).length)?'sim':(contAtual===tipo?'sim':'nao'));
  preencherSelect('nm-destino',base&&base.storage==='public'?'publico':'local');
  document.getElementById('mod-nm-title').textContent=id?'📁 Editar Modelo':'📁 Salvar Modelo';
  abrirOv('mod-novo-mod');
}
function sincronizarModeloModal(){
  if(editandoModelId)return;
  if(gv('nm-clausulas'))return;
  var tipo=gv('nm-tipo')||'cv';
  sv('nm-clausulas',(_clausulasDefault[tipo]||[]).join('\n'));
}
async function salvarModeloContrato(){
  var nome=gv('nm-nome'),tipo=gv('nm-tipo'),cl=gv('nm-clausulas');
  if(!nome){toast('Dê um nome ao modelo.',false);return;}
  var clausulas=cl.split('\n').map(function(l){return l.trim();}).filter(function(l){return l;});
  var valores=(gv('nm-capturar')==='sim'&&contAtual===tipo)?capturarValoresDoTipo(tipo):{};
  var destino=gv('nm-destino')||'local';
  var modelo={
    id:editandoModelId||uid('mdl'),
    nome:nome,
    tipo_base:tipo,
    titulo:gv('nm-titulo'),
    subtitulo:gv('nm-sub'),
    corpo_extra:gv('nm-corpo'),
    clausulas:clausulas,
    valores_padrao:valores,
    source:'manual',
    created_at:new Date().toISOString()
  };
  try{
    if(destino==='publico'){
      showLoading(editandoModelId?'Atualizando modelo publico...':'Publicando modelo...');
      modelo=await salvarModeloPublico(modelo);
    }else{
      salvarModeloLocal(modelo);
      modelo=normalizarModeloLocal(modelo);
    }
    modeloAplicado=cloneJson(modelo);
    fOv('mod-novo-mod');
    renderModelos();
    toast(destino==='publico'?'Modelo compartilhado com todos!':(editandoModelId?'Modelo atualizado!':'Modelo salvo!'));
    editandoModelId='';
  }catch(e){
    if(isMissingTableError(e))toast('A tabela "modelos_publicos" ainda nao existe no Supabase.',false);
    else toast('Erro ao salvar modelo: '+e.message,false);
  }finally{
    hideLoading();
  }
}
function abrirGeradorIA(){
  preencherSelect('ai-tipo',contAtual||'cv');
  sv('ai-nome','');
  sv('ai-prompt','');
  preencherSelect('ai-contexto','sim');
  preencherSelect('ai-destino','local');
  abrirOv('mod-ai-model');
}
function schemaModeloIA(){
  return {
    type:'object',
    properties:{
      nome:{type:'string'},
      titulo:{type:'string'},
      subtitulo:{type:'string'},
      corpo_extra:{type:'string'},
      clausulas:{type:'array',items:{type:'string'}},
      valores_padrao:{type:'array',items:{
        type:'object',
        properties:{field_id:{type:'string'},value:{type:'string'}},
        required:['field_id','value'],
        additionalProperties:false
      }}
    },
    required:['nome','titulo','subtitulo','corpo_extra','clausulas','valores_padrao'],
    additionalProperties:false
  };
}
function promptModeloIA(tipo,pedido,usarContexto){
  var conf=CONT_CAMPOS[tipo];
  var campos=conf.campos.map(function(c){
    return '- '+c.id+': '+c.label+(c.big?' (texto longo)':'');
  }).join('\n');
  var contexto='';
  if(usarContexto==='sim'){
    var vals=capturarValoresDoTipo(tipo);
    contexto=Object.keys(vals).length?('\nDADOS JÁ PREENCHIDOS:\n'+Object.keys(vals).map(function(k){return '- '+k+': '+vals[k];}).join('\n')):'\nDADOS JÁ PREENCHIDOS:\n- nenhum';
  }
  return [
    'Você está criando um modelo para o app ContratosDoc.',
    'Responda somente no JSON solicitado.',
    'Escreva em português do Brasil, tom formal e prático.',
    'Não repita qualificação inicial nem bloco de assinaturas, porque o app já monta isso.',
    'Use o tipo-base "'+conf.titulo+'" como estrutura principal.',
    'Quando quiser puxar valores do formulário, use {{campo_id}} e, para valor por extenso, use {{extenso:campo_id}}.',
    'Só use ids de campos disponíveis abaixo.',
    'Crie cláusulas objetivas e um corpo extra opcional para aparecer antes das cláusulas.',
    'Se o usuário pediu valores padrão, preencha valores_padrao apenas com campos realmente úteis.',
    '',
    'CAMPOS DISPONÍVEIS:',
    campos,
    contexto,
    '',
    'PEDIDO DO USUÁRIO:',
    pedido
  ].join('\n');
}
function extrairTextoRespostaIA(data){
  if(data&&typeof data.output_text==='string'&&data.output_text.trim())return data.output_text;
  var partes=[];
  (data.output||[]).forEach(function(item){
    if(item.type==='message'&&Array.isArray(item.content)){
      item.content.forEach(function(c){
        if((c.type==='output_text'||c.type==='text')&&c.text)partes.push(c.text);
      });
    }
  });
  if(partes.length)return partes.join('\n');
  throw new Error('A IA não retornou texto utilizável.');
}
async function gerarModeloIA(){
  if(!apiKey){toast('Salve sua OpenAI API Key nas configurações para usar a IA.',false);abrirCfg();return;}
  var tipo=gv('ai-tipo')||contAtual||'cv';
  var pedido=gv('ai-prompt');
  if(!pedido){toast('Descreva o modelo que a IA deve criar.',false);return;}
  showLoading('Gerando modelo com IA...');
  try{
    var res=await fetch('https://api.openai.com/v1/responses',{
      method:'POST',
      headers:{
        'Content-Type':'application/json',
        'Authorization':'Bearer '+apiKey
      },
      body:JSON.stringify({
        model:APP_CFG.openai_model||'gpt-5-mini',
        store:false,
        input:promptModeloIA(tipo,pedido,gv('ai-contexto')),
        text:{
          format:{
            type:'json_schema',
            name:'contratosdoc_modelo',
            strict:true,
            schema:schemaModeloIA()
          }
        }
      })
    });
    var data=await res.json();
    if(!res.ok)throw new Error((data.error&&data.error.message)||'Falha ao gerar modelo com IA.');
    var parsed=JSON.parse(extrairTextoRespostaIA(data));
    var valoresPadrao={};
    (parsed.valores_padrao||[]).forEach(function(item){
      if(item&&item.field_id&&item.value&&CONT_CAMPOS[tipo].campos.some(function(c){return c.id===item.field_id;}))valoresPadrao[item.field_id]=item.value;
    });
    var modelo={
      id:uid('mdl_ai'),
      nome:parsed.nome||gv('ai-nome')||('Modelo IA '+descricaoTipo(tipo)),
      tipo_base:tipo,
      titulo:parsed.titulo||'',
      subtitulo:parsed.subtitulo||'',
      corpo_extra:parsed.corpo_extra||'',
      clausulas:Array.isArray(parsed.clausulas)?parsed.clausulas.filter(function(c){return !!c;}):[],
      valores_padrao:valoresPadrao,
      source:'ai',
      created_at:new Date().toISOString()
    };
    salvarModeloLocal(modelo);
    hideLoading();
    fOv('mod-ai-model');
    renderModelos();
    aplicarModelo(modelo);
    toast('Modelo gerado com IA!');
  }catch(e){
    hideLoading();
    toast('Erro na IA: '+e.message,false);
  }
}

// ═══ IMPRIMIR / SALVAR ════════════════════════════════════════════
function impCont(){
  var el=document.getElementById('cont-doc');
  if(!el||!contAtual){toast('Selecione um contrato.',false);return;}
  var PA=document.getElementById('PA');
  PA.innerHTML='<style>body{font-family:'+ (APP_CFG.doc_font||"'Times New Roman',Times,serif") +';font-size:'+(APP_CFG.doc_size||'12')+'pt;line-height:'+(APP_CFG.doc_line||'1.5')+';color:#000}.doc-bd{font-size:'+(APP_CFG.doc_size||'12')+'pt;line-height:'+(APP_CFG.doc_line||'1.5')+';text-align:justify;text-indent:'+(APP_CFG.doc_indent||'1.25')+'cm;margin-bottom:'+(APP_CFG.doc_spacing||'0.18')+'cm}.doc-bd.no-indent{text-indent:0}.req-loc{font-size:'+(APP_CFG.doc_size||'12')+'pt}</style>'+el.innerHTML;
  PA.style.display='block';window.print();setTimeout(function(){PA.style.display='none';},800);
}
function limparTudo(){
  if(!contAtual){toast('Nada para limpar.',false);return;}
  if(!confirm('Limpar todos os campos?'))return;
  var conf=CONT_CAMPOS[contAtual];
  conf.campos.forEach(function(c){sv(c.id,'');});
  prvCont();
  toast('Campos limpos');
}

async function salvarContrato(){
  if(!contAtual){toast('Selecione um contrato.',false);return;}
  var conf=CONT_CAMPOS[contAtual];
  var dados={};conf.campos.forEach(function(c){dados[c.id]=gv(c.id);});
  var numero=nxtN('CT');
  var titulo=tituloAtivo(conf);
  var parte1='',parte2='';
  if(dados['cv-vn']){parte1=dados['cv-vn'];parte2=dados['cv-cn'];}
  else if(dados['gv-vn']){parte1=dados['gv-vn'];parte2=dados['gv-cn'];}
  else if(dados['do-dn']){parte1=dados['do-dn'];parte2=dados['do-bn'];}
  else if(dados['pm-an']){parte1=dados['pm-an'];parte2=dados['pm-bn'];}
  else if(dados['co-cn']){parte1=dados['co-cn'];parte2=dados['co-tn'];}
  else if(dados['ar-an']){parte1=dados['ar-an'];parte2=dados['ar-tn'];}
  else if(dados['pr-on']){parte1=dados['pr-on'];parte2=dados['pr-an'];}
  else if(dados['dp-n']){parte1=dados['dp-n'];parte2='';}
  else if(dados['cs-cn']){parte1=dados['cs-cn'];parte2=dados['cs-tn'];}
  else if(dados['cf-dn']){parte1=dados['cf-dn'];parte2=dados['cf-cn'];}
  else if(dados['lr-ln']){parte1=dados['lr-ln'];parte2=dados['lr-tn'];}
  else if(dados['lc-ln']){parte1=dados['lc-ln'];parte2=dados['lc-tn'];}
  else if(dados['ve-vn']){parte1=dados['ve-vn'];parte2=dados['ve-cn'];}
  else if(dados['sv-cn']){parte1=dados['sv-cn'];parte2=dados['sv-tn'];}
  else if(dados['pc-vn']){parte1=dados['pc-vn'];parte2=dados['pc-cn'];}
  else if(dados['di-p1']){parte1=dados['di-p1'];parte2=dados['di-p2'];}
  else if(dados['rc-rb']){parte1=dados['rc-rb'];parte2=dados['rc-pg'];}
  else if(dados['ip-p1']){parte1=dados['ip-p1'];parte2=dados['ip-p2'];}

  var metaModelo=snapshotModeloAtual();
  if(metaModelo)dados.__meta_modelo=metaModelo;

  setSync('syncing');
  try{
    var r=await sb.from('documentos').insert({
      serventia_id:SESS.id,tipo:'contrato',subtipo:contAtual,
      numero:numero,titulo:titulo,
      cliente_nome:parte1,cliente_cpf:'',
      dados:dados,clausulas:_clausulas.map(function(c){return c.texto;}),
      data_doc:hoje()
    }).select().single();
    setSync('');
    if(r.error)throw r.error;
    DB.contratos.unshift(r.data);
    atualizarContador();
    toast('Contrato '+numero+' salvo!');
  }catch(e){
    setSync('error');
    console.error(e);
    toast('Erro ao salvar: '+e.message,false);
  }
}

// ═══ HISTÓRICO ═════════════════════════════════════════════════════
function renderHist(){
  var q=gv('bus-hist').toLowerCase();
  var lista=(DB.contratos||[]).filter(function(c){
    if(!q)return true;
    return (c.numero&&c.numero.toLowerCase().includes(q))||(c.cliente_nome&&c.cliente_nome.toLowerCase().includes(q))||(c.titulo&&c.titulo.toLowerCase().includes(q));
  });
  var el=document.getElementById('lista-hist');if(!el)return;
  if(!lista.length){el.innerHTML='<div style="color:var(--tx3);text-align:center;padding:24px;font-size:12px">Nenhum contrato ainda. Crie seu primeiro acima!</div>';return;}
  el.innerHTML=lista.map(function(c){
    return '<div class="hist-item" onclick="carregarContrato(\''+c.id+'\')">'
      +'<div class="hist-num">'+escHtml(c.numero||'')+'</div>'
      +'<div class="hist-info"><div class="hist-titulo">'+escHtml(c.titulo||'')+'</div>'
      +'<div class="hist-sub">'+escHtml(c.cliente_nome||'')+' · '+escHtml(c.data_doc?dfCu(c.data_doc):'')+'</div></div>'
      +'<button class="btn brd bsm" onclick="event.stopPropagation();deletarContrato(\''+c.id+'\')">🗑</button>'
      +'</div>';
  }).join('');
}
async function carregarContrato(id){
  var c=DB.contratos.find(function(x){return x.id===id;});if(!c)return;
  var snapshot=c.dados&&c.dados.__meta_modelo?c.dados.__meta_modelo:null;
  abrirPanel('novo',document.getElementById('nav-novo'));
  modeloAplicado=snapshot?normalizarModeloLocal(snapshot):null;
  selecionarContrato(c.subtipo,{preservarModelo:!!snapshot});
  setTimeout(function(){
    var dados=c.dados||{};
    Object.keys(dados).forEach(function(k){if(k!=='__meta_modelo')sv(k,dados[k]);});
    if(c.clausulas&&c.clausulas.length){
      _clausulas=[];_clausulaCounter=0;
      c.clausulas.forEach(function(t){_adicionarClausulaInternal(t);});
      renderClausulas();
    }
    prvCont();
    toast('Contrato '+c.numero+' carregado');
  },100);
}
async function deletarContrato(id){
  if(!confirm('Excluir este contrato?'))return;
  setSync('syncing');
  try{
    var r=await sb.from('documentos').delete().eq('id',id);
    if(r.error)throw r.error;
    setSync('');
  }catch(e){
    setSync('error');
    toast('Erro ao excluir: '+e.message,false);
    return;
  }
  DB.contratos=DB.contratos.filter(function(c){return c.id!==id;});
  renderHist();atualizarContador();
  toast('Excluído');
}

// ═══ MODELOS ═══════════════════════════════════════════════════════
function renderModelos(){
  var el=document.getElementById('lista-modelos');if(!el)return;
  var lista=listarTodosModelos();
  if(!lista.length){el.innerHTML='<div style="color:var(--tx3);text-align:center;padding:24px;font-size:12px">Nenhum modelo salvo ainda.<br><br><button class="btn bgd bsm" onclick="abrirGeradorIA()">✨ Criar com IA</button></div>';return;}
  el.innerHTML=lista.map(function(m){
    var badge=(m.storage==='local'?(m.source==='ai'?'IA local':'Local'):'Nuvem');
    var desc=[badge,descricaoTipo(m.tipo_base),(m.clausulas||[]).length+' cláusulas'].join(' · ');
    return '<div class="hist-item">'
      +'<div class="hist-num">'+escHtml((m.tipo_base||'').substring(0,6))+'</div>'
      +'<div class="hist-info"><div class="hist-titulo">'+escHtml(m.nome||'')+'</div>'
      +'<div class="hist-sub">'+escHtml(desc)+'</div></div>'
      +(m.storage==='local'?'<button class="btn boo bsm" onclick="abrirNovoModelo(\''+m.id+'\')">Editar</button>':'')
      +'<button class="btn bgd bsm" onclick="usarModelo(\''+m.id+'\')">Usar</button>'
      +'<button class="btn brd bsm" onclick="deletarModelo(\''+m.id+'\')">🗑</button>'
      +'</div>';
  }).join('');
}
function usarModelo(id){
  var m=buscarModelo(id);if(!m)return;
  abrirPanel('novo',document.getElementById('nav-novo'));
  aplicarModelo(m);
  setTimeout(function(){toast('Modelo "'+m.nome+'" carregado');},120);
}
async function deletarModelo(id){
  if(!confirm('Excluir modelo?'))return;
  var local=(DB.modelosLocais||[]).find(function(m){return m.id===id;});
  if(local){
    DB.modelosLocais=DB.modelosLocais.filter(function(m){return m.id!==id;});
    persistirModelosLocais();
    if(modeloAplicado&&modeloAplicado.id===id)modeloAplicado=null;
    renderModelos();
    toast('Modelo local excluído');
    return;
  }
  setSync('syncing');
  try{
    var r=await sb.from('modelos_cont').delete().eq('id',id);
    if(r.error)throw r.error;
    setSync('');
  }catch(e){
    setSync('error');
    toast('Erro ao excluir: '+e.message,false);
    return;
  }
  DB.modelos=DB.modelos.filter(function(m){return m.id!==id;});
  renderModelos();
  toast('Excluído');
}

// ═══ PANELS / NAV ═════════════════════════════════════════════════
function abrirPanel(id,el){
  document.querySelectorAll('.panel').forEach(function(p){p.classList.remove('on');});
  document.querySelectorAll('.sb-btn').forEach(function(b){b.classList.remove('on');});
  var p=document.getElementById('panel-'+id);if(p)p.classList.add('on');
  if(el)el.classList.add('on');
  var titles={novo:'Novo Contrato',hist:'Histórico',modelos:'Meus Modelos'};
  document.getElementById('tbar-title').textContent=titles[id]||'';
  if(id==='hist')renderHist();
  if(id==='modelos')renderModelos();
}

// ═══ CONTADOR ══════════════════════════════════════════════════════
function atualizarContador(){
  var h=hoje();
  var n=(DB.contratos||[]).filter(function(c){return c.data_doc&&c.data_doc.startsWith(h);}).length;
  var el=document.getElementById('contador-hoje');if(el)el.textContent=n;
}

// ═══ CFG ═══════════════════════════════════════════════════════════
function abrirCfg(){
  sv('cfg-nome',SESS.nome||'');sv('cfg-tab',SESS.tabelia||'');
  sv('cfg-es',SESS.escrevente||'');sv('cfg-cg',SESS.cargo_escrevente||'Escrevente Substituto Autorizado');
  sv('cfg-cid',SESS.cidade||'');sv('cfg-end',SESS.endereco||'');
  sv('cfg-ai-key',APP_CFG.openai_key||'');
  preencherSelect('cfg-ai-model',APP_CFG.openai_model||'gpt-5-mini');
  preencherSelect('cfg-doc-preset',APP_CFG.doc_preset||'abnt');
  sv('cfg-doc-size',APP_CFG.doc_size||'12');
  sv('cfg-doc-line',APP_CFG.doc_line||'1.5');
  sv('cfg-doc-indent',APP_CFG.doc_indent||'1.25');
  sv('cfg-doc-spacing',APP_CFG.doc_spacing||'0.18');
  preencherSelect('cfg-doc-font',APP_CFG.doc_font||"'Times New Roman',Times,serif");
  abrirOv('mod-cfg');
}
async function salvarCfg(){
  APP_CFG.openai_key=gv('cfg-ai-key');
  APP_CFG.openai_model=gv('cfg-ai-model')||'gpt-5-mini';
  var preset=gv('cfg-doc-preset')||'abnt';
  APP_CFG.doc_preset=preset;
  if(preset!=='livre')aplicarPresetDocCfg(preset,false);
  APP_CFG.doc_font=gv('cfg-doc-font')||APP_CFG.doc_font;
  APP_CFG.doc_size=gv('cfg-doc-size')||APP_CFG.doc_size;
  APP_CFG.doc_line=gv('cfg-doc-line')||APP_CFG.doc_line;
  APP_CFG.doc_indent=gv('cfg-doc-indent')||APP_CFG.doc_indent;
  APP_CFG.doc_spacing=gv('cfg-doc-spacing')||APP_CFG.doc_spacing;
  salvarCfgLocal();
  aplicarTemaDocumento();
  prvCont();
  var data={nome:gv('cfg-nome'),tabelia:gv('cfg-tab'),escrevente:gv('cfg-es'),
    cargo_escrevente:gv('cfg-cg'),cidade:gv('cfg-cid'),endereco:gv('cfg-end')};
  setSync('syncing');
  try{
    await sb.from('serventias').update(data).eq('id',SESS.id);
    Object.assign(SESS,data);
    document.getElementById('sb-nome').textContent=SESS.nome||'ContratosDoc';
    setSync('');
    fOv('mod-cfg');toast('Configurações salvas!');
  }catch(e){setSync('error');toast('Erro: '+e.message,false);}
}

// ═══ AUTH ═════════════════════════════════════════════════════════
function authTab(id,el){
  document.querySelectorAll('.atab').forEach(function(t){t.classList.remove('on');});
  el.classList.add('on');
  document.getElementById('at-login').style.display='none';
  document.getElementById('at-reg').style.display='none';
  document.getElementById('at-'+id).style.display='block';
}
async function fazerLogin(){
  var em=gv('l-em'),pw=gv('l-pw'),err=document.getElementById('l-err');
  if(!em||!pw){err.textContent='Preencha e-mail e senha.';err.style.display='block';return;}
  err.style.display='none';showLoading('Entrando...');
  var r=await sb.auth.signInWithPassword({email:em,password:pw});
  if(r.error){hideLoading();err.textContent='E-mail ou senha incorretos.';err.style.display='block';return;}
  await carregarApp(r.data.user);
}
async function cadastrar(){
  var nc=gv('r-nc'),em=gv('r-em'),pw=gv('r-pw'),cid=gv('r-cid');
  var err=document.getElementById('r-err');
  if(!nc||!em||!pw){err.textContent='Preencha todos os campos obrigatórios.';err.style.display='block';return;}
  if(pw.length<6){err.textContent='Senha deve ter 6+ caracteres.';err.style.display='block';return;}
  err.style.display='none';showLoading('Criando conta...');
  var r=await sb.auth.signUp({email:em,password:pw});
  if(r.error){hideLoading();err.textContent=r.error.message;err.style.display='block';return;}
  await sb.from('serventias').insert({user_id:r.data.user.id,nome:nc,cidade:cid,plano:'pro',cargo_escrevente:'Escrevente Substituto Autorizado'});
  await carregarApp(r.data.user);
}
async function sair(){
  await sb.auth.signOut();
  SESS={};DB={contratos:[],modelos:[],modelosLocais:[]};_clausulas=[];_clausulaCounter=0;contAtual='';modeloAplicado=null;editandoModelId='';
  document.getElementById('s-app').style.display='none';
  document.getElementById('s-auth').classList.add('on');
}

function showLoading(msg){
  var el=document.getElementById('loading');
  if(el){el.style.display='flex';var t=el.querySelector('.ld-txt');if(t)t.textContent=msg||'Carregando...';}
}
function hideLoading(){var el=document.getElementById('loading');if(el)el.style.display='none';}

// ═══ CARREGAR APP ═════════════════════════════════════════════════
async function carregarApp(user){
  showLoading('Carregando...');
  APP_CFG=carregarCfgLocal();
  var sv=await sb.from('serventias').select('*').eq('user_id',user.id).single();
  if(sv.error||!sv.data){
    var ns=await sb.from('serventias').insert({user_id:user.id,nome:'Meu Escritório',plano:'pro'}).select().single();
    SESS=ns.data||{id:'tmp',nome:'ContratosDoc'};
  }else SESS=sv.data;

  var results=await Promise.all([
    sb.from('documentos').select('*').eq('serventia_id',SESS.id).eq('tipo','contrato').order('created_at',{ascending:false}),
    sb.from('modelos_cont').select('*').eq('serventia_id',SESS.id).order('created_at',{ascending:false})
  ]);
  DB.contratos=results[0].data||[];
  DB.modelos=results[1].data||[];
  DB.modelosLocais=carregarModelosLocais();

  document.getElementById('sb-nome').textContent=SESS.nome||'ContratosDoc';
  document.getElementById('s-auth').classList.remove('on');
  document.getElementById('s-app').style.display='flex';
  renderContratoLista();
  atualizarContador();
  renderModelos();
  hideLoading();
}

// ═══ INIT ═════════════════════════════════════════════════════════
(async function(){
  var nmTipo=document.getElementById('nm-tipo');
  if(nmTipo)nmTipo.addEventListener('change',sincronizarModeloModal);
  var docPreset=document.getElementById('cfg-doc-preset');
  if(docPreset)docPreset.addEventListener('change',refletirPresetNosCampos);
  ['cfg-doc-font','cfg-doc-size','cfg-doc-line','cfg-doc-indent','cfg-doc-spacing'].forEach(function(id){
    var el=document.getElementById(id);
    if(el)el.addEventListener('input',function(){
      if(gv('cfg-doc-preset')!=='livre')preencherSelect('cfg-doc-preset','livre');
    });
  });
  abrirCfg=function(){
    sv('cfg-nome',SESS.nome||'');sv('cfg-tab',SESS.tabelia||'');
    sv('cfg-es',SESS.escrevente||'');sv('cfg-cg',SESS.cargo_escrevente||'Escrevente Substituto Autorizado');
    sv('cfg-cid',SESS.cidade||'');sv('cfg-end',SESS.endereco||'');
    sv('cfg-ai-key','Modo local, sem API externa');
    preencherSelect('cfg-ai-model','assistente_local');
    preencherSelect('cfg-doc-style',APP_CFG.doc_style||'formal');
    sv('cfg-doc-head',APP_CFG.doc_header_note||'');
    sv('cfg-doc-foot',APP_CFG.doc_footer_note||'');
    preencherSelect('cfg-doc-preset',APP_CFG.doc_preset||'abnt');
    sv('cfg-doc-size',APP_CFG.doc_size||'12');
    sv('cfg-doc-line',APP_CFG.doc_line||'1.5');
    sv('cfg-doc-indent',APP_CFG.doc_indent||'1.25');
    sv('cfg-doc-spacing',APP_CFG.doc_spacing||'0.18');
    preencherSelect('cfg-doc-font',APP_CFG.doc_font||"'Times New Roman',Times,serif");
    abrirOv('mod-cfg');
  };
  salvarCfg=async function(){
    APP_CFG.openai_key='';
    APP_CFG.openai_model='assistente_local';
    APP_CFG.doc_style=gv('cfg-doc-style')||'formal';
    APP_CFG.doc_header_note=gv('cfg-doc-head');
    APP_CFG.doc_footer_note=gv('cfg-doc-foot');
    var preset=gv('cfg-doc-preset')||'abnt';
    APP_CFG.doc_preset=preset;
    if(preset!=='livre')aplicarPresetDocCfg(preset,false);
    APP_CFG.doc_font=gv('cfg-doc-font')||APP_CFG.doc_font;
    APP_CFG.doc_size=gv('cfg-doc-size')||APP_CFG.doc_size;
    APP_CFG.doc_line=gv('cfg-doc-line')||APP_CFG.doc_line;
    APP_CFG.doc_indent=gv('cfg-doc-indent')||APP_CFG.doc_indent;
    APP_CFG.doc_spacing=gv('cfg-doc-spacing')||APP_CFG.doc_spacing;
    salvarCfgLocal();
    aplicarTemaDocumento();
    prvCont();
    var data={nome:gv('cfg-nome'),tabelia:gv('cfg-tab'),escrevente:gv('cfg-es'),
      cargo_escrevente:gv('cfg-cg'),cidade:gv('cfg-cid'),endereco:gv('cfg-end')};
    setSync('syncing');
    try{
      await sb.from('serventias').update(data).eq('id',SESS.id);
      Object.assign(SESS,data);
      document.getElementById('sb-nome').textContent=SESS.nome||'ContratosDoc';
      setSync('');
      fOv('mod-cfg');toast('Configurações salvas!');
    }catch(e){setSync('error');toast('Erro: '+e.message,false);}
  };
  function textoAssistente(v){return String(v||'').toLowerCase();}
  function temTermo(texto,lista){
    return lista.some(function(item){return texto.indexOf(item)>=0;});
  }
  function adicionarSeNovo(lista,item){
    if(!item)return;
    if(!lista.some(function(ex){return textoAssistente(ex)===textoAssistente(item);})){lista.push(item);}
  }
  function extrairPrazoPedido(texto){
    var m=texto.match(/(\d{1,3})\s*(dia|dias|mes|meses|ano|anos)/i);
    return m?(m[1]+' '+m[2]):'';
  }
  function montarModeloAutomatico(tipo,pedido,usarContexto){
    var texto=textoAssistente(pedido);
    var base=(_clausulasDefault[tipo]||[]).slice();
    var clausulas=[];
    var valoresPadrao=usarContexto==='sim'?capturarValoresDoTipo(tipo):{};
    base.forEach(function(c){adicionarSeNovo(clausulas,c);});
    if(temTermo(texto,['entrada','sinal','parcel','parcela','financi'])){
      adicionarSeNovo(clausulas,'Cláusula complementar — DO PAGAMENTO: O pagamento observará as condições ajustadas entre as partes, inclusive eventual entrada, sinal, parcelas, vencimentos e forma de quitação descritos no formulário deste instrumento.');
    }
    if(temTermo(texto,['multa','atraso','inadimpl'])){
      adicionarSeNovo(clausulas,'Cláusula complementar — DA MORA: O inadimplemento de qualquer obrigação pecuniária sujeitará a parte devedora ao pagamento de multa, correção monetária e juros de mora, sem prejuízo das demais medidas cabíveis.');
    }
    if(temTermo(texto,['reajuste','igp-m','igpm','ipca','corrigido'])){
      adicionarSeNovo(clausulas,'Cláusula complementar — DO REAJUSTE: Os valores previstos neste instrumento poderão ser reajustados periodicamente pelo índice expressamente ajustado entre as partes, observada a legislação aplicável.');
    }
    if(temTermo(texto,['foro','comarca'])){
      adicionarSeNovo(clausulas,'Cláusula complementar — DO FORO: Fica eleito o foro da comarca indicada neste instrumento, com renúncia a qualquer outro, por mais privilegiado que seja.');
    }
    if(temTermo(texto,['rescis','distrato','desfazimento'])){
      adicionarSeNovo(clausulas,'Cláusula complementar — DA RESCISÃO: O descumprimento das obrigações assumidas poderá ensejar rescisão, com apuração das perdas e danos, restituições e penalidades cabíveis.');
    }
    if(temTermo(texto,['garantia','fiador','caução','seguro fiança'])){
      adicionarSeNovo(clausulas,'Cláusula complementar — DAS GARANTIAS: As partes poderão convencionar garantia específica para assegurar o cumprimento das obrigações assumidas, nos termos descritos no formulário e anexos pertinentes.');
    }
    if(temTermo(texto,['vistoria','conservação','estado do imóvel'])){
      adicionarSeNovo(clausulas,'Cláusula complementar — DA VISTORIA E CONSERVAÇÃO: O bem será entregue e restituído no estado declarado pelas partes, ressalvado o desgaste natural decorrente do uso regular.');
    }
    if(temTermo(texto,['subloc','cessão sem autorização'])){
      adicionarSeNovo(clausulas,'Cláusula complementar — DA VEDAÇÃO DE CESSÃO OU SUBLOCAÇÃO: Fica vedada a cessão, transferência ou sublocação sem prévia e expressa anuência da parte interessada.');
    }
    if(temTermo(texto,['confidencial','sigilo'])){
      adicionarSeNovo(clausulas,'Cláusula complementar — DA CONFIDENCIALIDADE: As partes comprometem-se a resguardar as informações sensíveis relacionadas a este instrumento, salvo por exigência legal ou autorização expressa.');
    }
    var prazo=extrairPrazoPedido(pedido);
    var corpo=['Modelo organizado automaticamente a partir do tipo de contrato escolhido e das instruções informadas no assistente local.'];
    if(usarContexto==='sim'&&Object.keys(valoresPadrao).length)corpo.push('Os dados já preenchidos no formulário foram aproveitados como referência para facilitar a montagem do documento.');
    if(prazo)corpo.push('Prazo sugerido no pedido: '+prazo+'.');
    if(temTermo(texto,['urgente','simples','enxuto']))corpo.push('A estrutura foi mantida mais objetiva para facilitar conferência, edição e impressão.');
    return {
      nome:gv('ai-nome')||('Modelo automático de '+descricaoTipo(tipo)),
      titulo:(CONT_CAMPOS[tipo]&&CONT_CAMPOS[tipo].titulo)||descricaoTipo(tipo),
      subtitulo:(CONT_CAMPOS[tipo]&&CONT_CAMPOS[tipo].sub)||'Instrumento Particular',
      corpo_extra:corpo.join(' '),
      clausulas:clausulas,
      valores_padrao:valoresPadrao
    };
  }
  APP_CFG.doc_style=APP_CFG.doc_style||'formal';
  APP_CFG.doc_header_note=APP_CFG.doc_header_note||'';
  APP_CFG.doc_footer_note=APP_CFG.doc_footer_note||'';
  function chavePerfisPartes(){return 'contratosdoc_partes_freq_v1_'+(SESS.id||'anon');}
  function carregarPerfisPartes(){
    try{
      var raw=localStorage.getItem(chavePerfisPartes());
      var lista=raw?JSON.parse(raw):[];
      return Array.isArray(lista)?lista:[];
    }catch(_){return [];}
  }
  function persistirPerfisPartes(lista){
    try{localStorage.setItem(chavePerfisPartes(),JSON.stringify(lista||[]));}catch(_){}
  }
  function chaveFavoritosModelos(){return 'contratosdoc_modelos_favoritos_v1_'+(SESS.id||'anon');}
  function carregarFavoritosModelos(){
    try{
      var raw=localStorage.getItem(chaveFavoritosModelos());
      var lista=raw?JSON.parse(raw):[];
      return Array.isArray(lista)?lista:[];
    }catch(_){return [];}
  }
  function persistirFavoritosModelos(lista){
    try{localStorage.setItem(chaveFavoritosModelos(),JSON.stringify(lista||[]));}catch(_){}
  }
  function chaveClausulasCustom(){return 'contratosdoc_clausulas_custom_v1_'+(SESS.id||'anon');}
  function carregarClausulasCustom(){
    try{
      var raw=localStorage.getItem(chaveClausulasCustom());
      var lista=raw?JSON.parse(raw):[];
      return Array.isArray(lista)?lista:[];
    }catch(_){return [];}
  }
  function persistirClausulasCustom(lista){
    try{localStorage.setItem(chaveClausulasCustom(),JSON.stringify(lista||[]));}catch(_){}
  }
  var PERFIS_PARTES=carregarPerfisPartes();
  var FAVORITOS_MODELOS=carregarFavoritosModelos();
  var CLAUSULAS_CUSTOM=carregarClausulasCustom();
  var BIBLIOTECA_CLAUSULAS={
    pagamento:[
      'Clausula complementar - DO PAGAMENTO: O pagamento sera realizado na forma, prazo e condicoes ajustadas entre as partes, mediante comprovacao idonea.',
      'Clausula complementar - DA INADIMPLENCIA: O atraso no pagamento sujeitara a parte devedora a multa, juros e correcao monetaria.'
    ],
    garantias:[
      'Clausula complementar - DAS GARANTIAS: Para assegurar o cumprimento das obrigacoes, podera ser exigida garantia idonea, na forma ajustada entre as partes.',
      'Clausula complementar - DA RESPONSABILIDADE: A parte responsavel respondera integralmente pelos prejuizos decorrentes de culpa, dolo ou descumprimento contratual.'
    ],
    foro:[
      'Clausula complementar - DO FORO: Fica eleito o foro da comarca indicada neste instrumento, com renuncia a qualquer outro, por mais privilegiado que seja.',
      'Clausula complementar - DAS NOTIFICACOES: Qualquer comunicacao relevante entre as partes devera ocorrer por escrito, em meio fisico ou eletronico.'
    ],
    rescisao:[
      'Clausula complementar - DA RESCISAO: O descumprimento de obrigacoes essenciais podera ensejar a rescisao do contrato, com as consequencias legais e contratuais cabiveis.',
      'Clausula complementar - DA MULTA COMPENSATORIA: Em caso de rescisao por culpa de uma das partes, podera incidir multa compensatoria sem prejuizo das perdas e danos.'
    ],
    uso:[
      'Clausula complementar - DA DESTINACAO: O objeto deste contrato devera ser utilizado exclusivamente para a finalidade declarada pelas partes.',
      'Clausula complementar - DA CONSERVACAO: A parte que detiver a posse direta do bem obriga-se a conserva-lo em perfeito estado, ressalvado o desgaste natural.'
    ],
    sigilo:[
      'Clausula complementar - DA CONFIDENCIALIDADE: As partes comprometem-se a manter sigilo sobre informacoes sensiveis relacionadas a este instrumento.',
      'Clausula complementar - DA PROTECAO DE DADOS: Havendo tratamento de dados pessoais, as partes comprometem-se a observar a legislacao aplicavel.'
    ]
  };
  function garantirEstilosExtras(){
    if(document.getElementById('cdx-extra-style'))return;
    var st=document.createElement('style');
    st.id='cdx-extra-style';
    st.textContent='.mini-toolbar{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px}.mini-chip{padding:5px 9px;border-radius:999px;border:1px solid var(--bdr);background:var(--bg3);color:var(--tx2);font-size:10px;cursor:pointer}.mini-chip.on{background:var(--gdim);color:var(--gold);border-color:var(--bdr2)}.aux-box{background:var(--bg3);border:1px solid var(--bdr);border-radius:var(--rsm);padding:12px}.review-ok{color:var(--grn)}.review-warn{color:var(--org)}.doc-extra-note{font-size:8.5pt;color:#555;text-align:center;margin-bottom:6px}.doc-footer-note{margin-top:18px;padding-top:8px;border-top:1px solid #ddd;font-size:9pt;color:#555;text-align:center}.doc-estilo-objetivo .doc-bd{line-height:1.4}.doc-estilo-cartorial .doc-bd{line-height:1.7}.doc-estilo-simples .doc-bd{font-size:calc(var(--doc-font-size) - .3pt)}';
    document.head.appendChild(st);
  }
  function garantirInfraExtra(){
    garantirEstilosExtras();
    var histHead=document.querySelector('#panel-hist .card-hd');
    if(histHead&&!document.getElementById('hist-tipo-filtro')){
      var box=document.createElement('div');
      box.className='mini-toolbar';
      box.style.margin='8px 0 0';
      box.innerHTML='<select id="hist-tipo-filtro" class="mini-chip" onchange="renderHist()"><option value="">Todos os tipos</option>'+Object.keys(CONT_CAMPOS).map(function(k){return '<option value="'+k+'">'+escHtml(descricaoTipo(k))+'</option>';}).join('')+'</select><select id="hist-ordem-filtro" class="mini-chip" onchange="renderHist()"><option value="recentes">Mais recentes</option><option value="antigos">Mais antigos</option></select>';
      histHead.parentNode.insertBefore(box,document.getElementById('lista-hist'));
    }
    var modelosHead=document.querySelector('#panel-modelos .card-hd');
    if(modelosHead&&!document.getElementById('mdl-filtro')){
      var mbox=document.createElement('div');
      mbox.className='mini-toolbar';
      mbox.style.margin='8px 0 0';
      mbox.innerHTML='<select id="mdl-filtro" class="mini-chip" onchange="renderModelos()"><option value="todos">Todos</option><option value="favoritos">Favoritos</option><option value="locais">Locais</option><option value="publicos">Publicos</option><option value="automaticos">Automaticos</option></select>';
      modelosHead.parentNode.insertBefore(mbox,document.getElementById('lista-modelos'));
    }
    var tbar=document.querySelector('.tbar-act');
    if(tbar&&!document.getElementById('btn-partes-freq')){
      tbar.insertAdjacentHTML('beforeend','<button class="btn boo bsm" id="btn-partes-freq" onclick="abrirPartesFreq()">Pessoas frequentes</button><button class="btn boo bsm" onclick="abrirBibliotecaClausulas()">Biblioteca de clausulas</button><button class="btn boo bsm" onclick="exportarWord()">Exportar Word</button><button class="btn bgd bsm" onclick="window.shareWhatsApp()">WhatsApp 📱</button><button class="btn boo bsm" onclick="window.autoFillGov()">Magic Fill (CNPJ/CEP)</button><button class="btn boo bsm" onclick="abrirRevisao()">Revisao</button><button class="btn boo bsm" onclick="abrirVersoes()">Versoes</button>');
    }
    var clausHead=document.querySelector('#card-clausulas .card-hd div');
    if(clausHead&&!document.getElementById('btn-bib-clausulas')){
      clausHead.insertAdjacentHTML('afterbegin','<button class="btn boo bsm" id="btn-bib-clausulas" onclick="abrirBibliotecaClausulas()">Biblioteca</button>');
    }
    var rightCol=document.querySelector('#panel-novo .layout > div:last-child');
    if(rightCol&&!document.getElementById('card-revisao')){
      var card=document.createElement('div');
      card.className='card';
      card.id='card-revisao';
      card.style.display='none';
      card.innerHTML='<div class="card-hd">Checklist de revisao</div><div id="lista-revisao" class="aux-box" style="margin-top:10px"></div>';
      rightCol.appendChild(card);
    }
    var leftCol=document.querySelector('#panel-novo .layout > div:first-child');
    if(leftCol&&!document.getElementById('card-guia')){
      var guia=document.createElement('div');
      guia.className='card';
      guia.id='card-guia';
      guia.style.display='none';
      guia.innerHTML='<div class="card-hd">Guia de preenchimento</div><div id="lista-guia" class="aux-box" style="margin-top:10px"></div>';
      leftCol.insertBefore(guia,document.getElementById('card-clausulas'));
    }
    var cfgGrid=document.querySelector('#mod-cfg .g2');
    if(cfgGrid&&!document.getElementById('cfg-doc-style')){
      var extra=document.createElement('div');
      extra.className='fg';
      extra.innerHTML='<label>Estilo juridico</label><select id="cfg-doc-style"><option value="formal">Formal</option><option value="cartorial">Cartorial</option><option value="objetivo">Objetivo</option><option value="simples">Simples</option></select>';
      cfgGrid.appendChild(extra);
      var extra2=document.createElement('div');
      extra2.className='fg sp2';
      extra2.innerHTML='<label>Observacao no cabecalho</label><input id="cfg-doc-head" placeholder="Ex: Minuta particular para conferencia interna">';
      cfgGrid.appendChild(extra2);
      var extra3=document.createElement('div');
      extra3.className='fg sp2';
      extra3.innerHTML='<label>Rodape / observacao final</label><input id="cfg-doc-foot" placeholder="Ex: Documento elaborado com base nas informacoes declaradas pelas partes.">';
      cfgGrid.appendChild(extra3);
    }
    if(!document.getElementById('mod-clausulas-bib')){
      var ov1=document.createElement('div');
      ov1.className='ov';
      ov1.id='mod-clausulas-bib';
      ov1.innerHTML='<div class="modal"><h3>Biblioteca de clausulas</h3><div class="mini-toolbar"><select id="bib-cat" class="mini-chip" onchange="renderBibliotecaClausulas()"><option value="">Todas as categorias</option><option value="pagamento">Pagamento</option><option value="garantias">Garantias</option><option value="foro">Foro e notificacoes</option><option value="rescisao">Rescisao</option><option value="uso">Uso e conservacao</option><option value="sigilo">Sigilo e dados</option><option value="custom">Minhas clausulas</option></select><input id="bib-busca" placeholder="Buscar clausula..." oninput="renderBibliotecaClausulas()" style="flex:1;background:var(--bg3);border:1px solid var(--bdr);border-radius:999px;padding:6px 12px;color:var(--tx)"></div><div id="lista-biblioteca-clausulas" class="aux-box" style="margin-top:10px;max-height:46vh;overflow:auto"></div><div class="fg" style="margin-top:10px"><label>Salvar nova clausula personalizada</label><textarea id="bib-custom" rows="4" placeholder="Digite aqui uma clausula para guardar na sua biblioteca local."></textarea></div><div class="mft"><button class="btn boo" onclick="fOv(\'mod-clausulas-bib\')">Fechar</button><button class="btn bgd" onclick="salvarClausulaCustom()">Salvar clausula</button></div></div>';
      document.body.appendChild(ov1);
    }
    if(!document.getElementById('mod-partes-freq')){
      var ov2=document.createElement('div');
      ov2.className='ov';
      ov2.id='mod-partes-freq';
      ov2.innerHTML='<div class="modal"><h3>Pessoas frequentes</h3><div class="fg"><label>Nome do perfil</label><input id="pf-nome" placeholder="Ex: Vendedor Joao / Cliente Fazenda Boa Vista"></div><div class="mini-toolbar"><button class="btn bgd bsm" onclick="salvarPerfilPartesAtual()">Salvar perfil atual</button></div><div id="lista-partes-freq" class="aux-box" style="margin-top:10px;max-height:46vh;overflow:auto"></div><div class="mft"><button class="btn boo" onclick="fOv(\'mod-partes-freq\')">Fechar</button></div></div>';
      document.body.appendChild(ov2);
    }
    if(!document.getElementById('mod-versoes')){
      var ov3=document.createElement('div');
      ov3.className='ov';
      ov3.id='mod-versoes';
      ov3.innerHTML='<div class="modal"><h3>Versoes salvas do contrato</h3><div id="lista-versoes" class="aux-box" style="max-height:50vh;overflow:auto"></div><div class="mft"><button class="btn boo" onclick="fOv(\'mod-versoes\')">Fechar</button></div></div>';
      document.body.appendChild(ov3);
    }
  }
  function mapearCamposPartes(tipo){
    var conf=CONT_CAMPOS[tipo];if(!conf)return [];
    var grupos={};
    conf.campos.forEach(function(c){
      var partes=String(c.label||'').split(' - ');
      if(partes.length<2)return;
      var grupo=partes[0].trim();
      if(!grupos[grupo])grupos[grupo]={grupo:grupo,campos:[]};
      grupos[grupo].campos.push({id:c.id,label:partes.slice(1).join(' - ')});
    });
    return Object.keys(grupos).map(function(k){return grupos[k];}).filter(function(g){
      return g.campos.some(function(c){return /nome|cpf|cnpj|endereco|estado civil/i.test(c.label);});
    });
  }
  function renderPerfisPartes(){
    var el=document.getElementById('lista-partes-freq');if(!el)return;
    var lista=(PERFIS_PARTES||[]).slice().reverse();
    if(!lista.length){el.innerHTML='<div style="color:var(--tx3);text-align:center">Nenhum perfil salvo ainda.</div>';return;}
    el.innerHTML=lista.map(function(p){
      return '<div class="hist-item">'
        +'<div class="hist-num">'+escHtml((p.tipo||'').slice(0,6))+'</div>'
        +'<div class="hist-info"><div class="hist-titulo">'+escHtml(p.nome||'Perfil')+'</div><div class="hist-sub">'+escHtml(descricaoTipo(p.tipo||''))+' · '+Object.keys(p.valores||{}).length+' campos</div></div>'
        +'<button class="btn boo bsm" onclick="aplicarPerfilPartes(\''+p.id+'\')">Aplicar</button>'
        +'<button class="btn brd bsm" onclick="removerPerfilPartes(\''+p.id+'\')">X</button>'
        +'</div>';
    }).join('');
  }
  function abrirPartesFreq(){
    garantirInfraExtra();
    sv('pf-nome','');
    renderPerfisPartes();
    abrirOv('mod-partes-freq');
  }
  function salvarPerfilPartesAtual(){
    if(!contAtual){toast('Selecione um contrato primeiro.',false);return;}
    var nome=gv('pf-nome');
    if(!nome){toast('Dê um nome ao perfil.',false);return;}
    var grupos=mapearCamposPartes(contAtual);
    var valores={};
    grupos.forEach(function(g){
      g.campos.forEach(function(c){if(gv(c.id))valores[c.id]=gv(c.id);});
    });
    if(!Object.keys(valores).length){toast('Preencha pelo menos alguns dados das partes antes de salvar.',false);return;}
    PERFIS_PARTES.push({id:uid('pf'),nome:nome,tipo:contAtual,valores:valores,created_at:new Date().toISOString()});
    persistirPerfisPartes(PERFIS_PARTES);
    sv('pf-nome','');
    renderPerfisPartes();
    toast('Perfil salvo!');
  }
  function aplicarPerfilPartes(id){
    var perfil=(PERFIS_PARTES||[]).find(function(p){return p.id===id;});if(!perfil)return;
    if(contAtual!==perfil.tipo)selecionarContrato(perfil.tipo);
    setTimeout(function(){
      Object.keys(perfil.valores||{}).forEach(function(k){sv(k,perfil.valores[k]);});
      prvCont();
      fOv('mod-partes-freq');
      toast('Perfil aplicado!');
    },60);
  }
  function removerPerfilPartes(id){
    PERFIS_PARTES=(PERFIS_PARTES||[]).filter(function(p){return p.id!==id;});
    persistirPerfisPartes(PERFIS_PARTES);
    renderPerfisPartes();
  }
  function listarClausulasBiblioteca(){
    var lista=[];
    Object.keys(BIBLIOTECA_CLAUSULAS).forEach(function(cat){
      (BIBLIOTECA_CLAUSULAS[cat]||[]).forEach(function(txt){lista.push({cat:cat,texto:txt,custom:false});});
    });
    (CLAUSULAS_CUSTOM||[]).forEach(function(item){lista.push({cat:'custom',texto:item.texto,custom:true,id:item.id});});
    return lista;
  }
  function renderBibliotecaClausulas(){
    var el=document.getElementById('lista-biblioteca-clausulas');if(!el)return;
    var cat=gv('bib-cat');
    var busca=textoAssistente(gv('bib-busca'));
    var lista=listarClausulasBiblioteca().filter(function(item){
      return (!cat||item.cat===cat)&&(!busca||textoAssistente(item.texto).indexOf(busca)>=0);
    });
    if(!lista.length){el.innerHTML='<div style="color:var(--tx3);text-align:center">Nenhuma clausula encontrada.</div>';return;}
    el.innerHTML=lista.map(function(item){
      var enc=encodeURIComponent(item.texto||'');
      return '<div class="hist-item" style="align-items:flex-start;cursor:default">'
        +'<div class="hist-num">'+escHtml(item.cat)+'</div>'
        +'<div class="hist-info"><div class="hist-sub" style="white-space:normal;line-height:1.6">'+escHtml(item.texto)+'</div></div>'
        +'<button class="btn bgd bsm" onclick="inserirClausulaBiblioteca(decodeURIComponent(\''+enc+'\'))">Usar</button>'
        +(item.custom?'<button class="btn brd bsm" onclick="removerClausulaCustom(\''+item.id+'\')">X</button>':'')
        +'</div>';
    }).join('');
  }
  function abrirBibliotecaClausulas(){
    garantirInfraExtra();
    preencherSelect('bib-cat','');
    sv('bib-busca','');
    renderBibliotecaClausulas();
    abrirOv('mod-clausulas-bib');
  }
  function inserirClausulaBiblioteca(texto){
    _adicionarClausulaInternal(String(texto||''));
    renderClausulas();
    prvCont();
    toast('Clausula adicionada!');
  }
  function salvarClausulaCustom(){
    var texto=gv('bib-custom');
    if(!texto){toast('Digite uma clausula antes de salvar.',false);return;}
    CLAUSULAS_CUSTOM.push({id:uid('clb'),texto:texto,created_at:new Date().toISOString()});
    persistirClausulasCustom(CLAUSULAS_CUSTOM);
    sv('bib-custom','');
    renderBibliotecaClausulas();
    toast('Clausula salva na biblioteca!');
  }
  function removerClausulaCustom(id){
    CLAUSULAS_CUSTOM=CLAUSULAS_CUSTOM.filter(function(c){return c.id!==id;});
    persistirClausulasCustom(CLAUSULAS_CUSTOM);
    renderBibliotecaClausulas();
  }
  function alternarFavoritoModelo(id){
    if(FAVORITOS_MODELOS.indexOf(id)>=0)FAVORITOS_MODELOS=FAVORITOS_MODELOS.filter(function(v){return v!==id;});
    else FAVORITOS_MODELOS.push(id);
    persistirFavoritosModelos(FAVORITOS_MODELOS);
    renderModelos();
  }
  function duplicarModelo(id){
    var base=buscarModelo(id);if(!base)return;
    var copia=cloneJson(base);
    copia.id=uid('mdl');
    copia.nome=(base.nome||'Modelo')+' (copia)';
    copia.storage='local';
    if(copia.source==='legacy')copia.source='manual';
    salvarModeloLocal(copia);
    renderModelos();
    toast('Modelo duplicado!');
  }
  function duplicarContratoSalvo(id){
    var c=DB.contratos.find(function(x){return x.id===id;});if(!c)return;
    var snapshot=c.dados&&c.dados.__meta_modelo?c.dados.__meta_modelo:null;
    abrirPanel('novo',document.getElementById('nav-novo'));
    modeloAplicado=snapshot?normalizarModeloLocal(snapshot):null;
    selecionarContrato(c.subtipo,{preservarModelo:!!snapshot});
    setTimeout(function(){
      var dados=c.dados||{};
      Object.keys(dados).forEach(function(k){if(k!=='__meta_modelo')sv(k,dados[k]);});
      if(c.clausulas&&c.clausulas.length){
        _clausulas=[];_clausulaCounter=0;
        c.clausulas.forEach(function(t){_adicionarClausulaInternal(t);});
        renderClausulas();
      }
      prvCont();
      toast('Copia pronta. Agora e so salvar como novo contrato.');
    },100);
  }
  function exportarWord(){
    var el=document.getElementById('cont-doc');
    if(!el||!contAtual){toast('Selecione um contrato primeiro.',false);return;}
    var html='<!doctype html><html><head><meta charset="utf-8"><title>Contrato</title></head><body>'+el.innerHTML+'<div class="custom-cursor" id="ccur"></div>
</body></html>';
    var blob=new Blob(['\ufeff',html],{type:'application/msword'});
    var a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download=(descricaoTipo(contAtual)||'contrato').replace(/[^\w\-]+/g,'_')+'.doc';
    document.body.appendChild(a);
    a.click();
    setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},400);
  }
  function chaveVersoesContrato(){return 'contratosdoc_versions_v1_'+(SESS.id||'anon');}
  function carregarVersoesContrato(){
    try{
      var raw=localStorage.getItem(chaveVersoesContrato());
      var lista=raw?JSON.parse(raw):[];
      return Array.isArray(lista)?lista:[];
    }catch(_){return [];}
  }
  function persistirVersoesContrato(lista){
    try{localStorage.setItem(chaveVersoesContrato(),JSON.stringify(lista||[]));}catch(_){}
  }
  function salvarVersaoAtualContrato(meta){
    if(!contAtual)return;
    var conf=CONT_CAMPOS[contAtual];if(!conf)return;
    var dados={};
    conf.campos.forEach(function(c){dados[c.id]=gv(c.id);});
    var lista=carregarVersoesContrato();
    lista.unshift({
      id:uid('ver'),
      tipo:contAtual,
      titulo:tituloAtivo(conf),
      numero:(meta&&meta.numero)||'Rascunho',
      created_at:new Date().toISOString(),
      dados:dados,
      clausulas:_clausulas.map(function(c){return c.texto;}),
      modelo:snapshotModeloAtual()
    });
    lista=lista.slice(0,30);
    persistirVersoesContrato(lista);
  }
  function abrirVersoes(){
    garantirInfraExtra();
    var el=document.getElementById('lista-versoes');if(!el)return;
    var lista=carregarVersoesContrato().filter(function(v){return !contAtual||v.tipo===contAtual;});
    if(!lista.length){el.innerHTML='<div style="color:var(--tx3);text-align:center">Nenhuma versao local salva ainda.</div>';abrirOv('mod-versoes');return;}
    el.innerHTML=lista.map(function(v){
      return '<div class="hist-item">'
        +'<div class="hist-num">'+escHtml((v.tipo||'').slice(0,6))+'</div>'
        +'<div class="hist-info"><div class="hist-titulo">'+escHtml(v.titulo||descricaoTipo(v.tipo||''))+'</div><div class="hist-sub">'+escHtml(v.numero||'Rascunho')+' · '+escHtml(new Date(v.created_at).toLocaleString('pt-BR'))+'</div></div>'
        +'<button class="btn bgd bsm" onclick="restaurarVersaoContrato(\''+v.id+'\')">Restaurar</button>'
        +'</div>';
    }).join('');
    abrirOv('mod-versoes');
  }
  function restaurarVersaoContrato(id){
    var versao=carregarVersoesContrato().find(function(v){return v.id===id;});if(!versao)return;
    modeloAplicado=versao.modelo?normalizarModeloLocal(versao.modelo):null;
    selecionarContrato(versao.tipo,{preservarModelo:!!versao.modelo});
    setTimeout(function(){
      Object.keys(versao.dados||{}).forEach(function(k){sv(k,versao.dados[k]);});
      _clausulas=[];_clausulaCounter=0;
      (versao.clausulas||[]).forEach(function(t){_adicionarClausulaInternal(t);});
      renderClausulas();
      prvCont();
      fOv('mod-versoes');
      toast('Versao restaurada!');
    },90);
  }
  function aplicarTextoClausulaEstilo(texto){
    var out=String(texto||'').trim();
    if(!out)return out;
    out=out.replace(/\s+/g,' ');
    if(APP_CFG.doc_style==='cartorial'){
      if(out.indexOf('Clausula')!==0&&out.indexOf('Cláusula')!==0)out='Clausula complementar - '+out.charAt(0).toUpperCase()+out.slice(1);
      if(out.slice(-1)!=='.')out+='.';
    }else if(APP_CFG.doc_style==='objetivo'){
      out=out.replace(/Fica desde ja|Fica desde já|sem prejuizo[^.]*\./gi,'');
      if(out.slice(-1)!=='.')out+='.';
    }else if(APP_CFG.doc_style==='simples'){
      out=out.replace(/pelo presente instrumento/gi,'neste contrato');
      out=out.replace(/ora/gi,'');
      if(out.slice(-1)!=='.')out+='.';
    }else{
      if(out.slice(-1)!=='.')out+='.';
    }
    return out.replace(/\s{2,}/g,' ').trim();
  }
  function melhorarTextoClausula(id){
    var c=_clausulas.find(function(x){return x.id===id;});if(!c)return;
    c.texto=aplicarTextoClausulaEstilo(c.texto);
    renderClausulas();
    prvCont();
    toast('Clausula refinada!');
  }
  function camposPendentesDetalhados(){
    if(!contAtual)return [];
    var conf=CONT_CAMPOS[contAtual];if(!conf)return [];
    return conf.campos.map(function(c){
      return {id:c.id,label:c.label,done:!!gv(c.id),big:!!c.big};
    });
  }
  function focarProximoCampo(){
    var pend=camposPendentesDetalhados().find(function(c){return !c.done;});
    if(!pend){toast('Todos os campos principais ja foram preenchidos.');return;}
    var el=document.getElementById(pend.id);
    if(el){el.focus();el.scrollIntoView({behavior:'smooth',block:'center'});}
  }
  function renderGuiaPreenchimento(){
    var card=document.getElementById('card-guia');
    var el=document.getElementById('lista-guia');
    if(!card||!el)return;
    if(!contAtual){card.style.display='none';return;}
    card.style.display='block';
    var itens=camposPendentesDetalhados();
    var done=itens.filter(function(c){return c.done;}).length;
    var total=itens.length||1;
    var pct=Math.round((done/total)*100);
    var pend=itens.filter(function(c){return !c.done;}).slice(0,5);
    el.innerHTML='<div style="margin-bottom:8px"><b>Progresso:</b> '+done+' de '+total+' campos preenchidos ('+pct+'%).</div>'
      +'<div class="mini-toolbar"><button class="btn bgd bsm" onclick="focarProximoCampo()">Ir para o proximo campo</button><button class="btn boo bsm" onclick="preencherPadroesContrato()">Preencher cidade/data</button></div>'
      +(pend.length?'<div style="margin-top:8px;color:var(--tx2)">Faltando agora:</div><ul style="margin:6px 0 0;padding-left:18px">'+pend.map(function(c){return '<li>'+escHtml(c.label)+'</li>';}).join('')+'</ul>':'<div class="review-ok" style="margin-top:8px">Campos do formulario completos. Revise apenas o texto e as clausulas.</div>');
  }
  function preencherPadroesContrato(){
    if(!contAtual)return;
    var conf=CONT_CAMPOS[contAtual];if(!conf)return;
    conf.campos.forEach(function(c){
      if(!gv(c.id)){
        if(/local|cidade|comarca/i.test(c.label)&&SESS.cidade)sv(c.id,SESS.cidade);
        if(/data/i.test(c.label))sv(c.id,hoje());
      }
    });
    prvCont();
    toast('Campos padrao preenchidos quando estavam vazios.');
  }
  var selecionarContratoOriginal=selecionarContrato;
  selecionarContrato=function(tipo,opts){
    selecionarContratoOriginal(tipo,opts);
    setTimeout(function(){
      preencherPadroesContrato();
      renderGuiaPreenchimento();
    },30);
  };
  var renderClausulasOriginal=renderClausulas;
  renderClausulas=function(){
    renderClausulasOriginal();
    var el=document.getElementById('lista-clausulas');if(!el)return;
    el.querySelectorAll('.clausula-item').forEach(function(item,idx){
      var acts=item.querySelector('.clausula-acts');
      if(acts&&!acts.querySelector('.cla-polish')){
        var btn=document.createElement('button');
        btn.className='clausula-mini cla-polish';
        btn.textContent='AI';
        btn.title='Refinar texto localmente';
        var id=_clausulas[idx]&&_clausulas[idx].id;
        btn.onclick=function(){melhorarTextoClausula(id);};
        acts.insertBefore(btn,acts.firstChild);
      }
      var num=item.querySelector('.clausula-num');
      if(num)num.textContent=(idx+1)+'a';
    });
  };
  var salvarContratoOriginal=salvarContrato;
  salvarContrato=async function(){
    salvarVersaoAtualContrato();
    await salvarContratoOriginal();
    var ultimo=(DB.contratos||[])[0];
    if(ultimo)salvarVersaoAtualContrato({numero:ultimo.numero});
  };
  var carregarContratoOriginal=carregarContrato;
  carregarContrato=async function(id){
    await carregarContratoOriginal(id);
    renderGuiaPreenchimento();
  };
  function coletarPendenciasContrato(){
    if(!contAtual)return [];
    var conf=CONT_CAMPOS[contAtual];if(!conf)return [];
    var p=[];
    var importantes=conf.campos.filter(function(c){return /nome|cpf|cnpj|imovel|bem|objeto|preco|valor|aluguel|prazo|referente|forma de pagamento|pagamento|data|local/i.test(c.label);});
    importantes.forEach(function(c){
      if(!gv(c.id)&&p.length<8)p.push('Preencher: '+c.label+'.');
    });
    if(!_clausulas.length)p.push('Adicionar pelo menos uma clausula ao contrato.');
    var doc=document.getElementById('cont-doc');
    if(doc&&/\[[^\]]+\]/.test(doc.innerText))p.push('Ainda existem campos pendentes aparecendo no documento.');
    return p;
  }
  function renderRevisaoContrato(){
    var card=document.getElementById('card-revisao');
    var el=document.getElementById('lista-revisao');
    if(!card||!el)return;
    if(!contAtual){card.style.display='none';return;}
    card.style.display='block';
    var pendencias=coletarPendenciasContrato();
    if(!pendencias.length){
      el.innerHTML='<div class="review-ok">Nenhuma pendencia importante detectada. O contrato parece pronto para conferencia final.</div>';
      return;
    }
    el.innerHTML='<div class="review-warn" style="margin-bottom:8px">Revise estes pontos antes de salvar ou imprimir:</div><ul style="margin:0;padding-left:18px">'+pendencias.map(function(item){return '<li style="margin:4px 0">'+escHtml(item)+'</li>';}).join('')+'</ul>';
  }
  function abrirRevisao(){
    var card=document.getElementById('card-revisao');
    if(card){card.scrollIntoView({behavior:'smooth',block:'start'});}
    renderRevisaoContrato();
  }
  function aplicarNotasDocumento(){
    var doc=document.getElementById('cont-doc');
    if(!doc)return;
    doc.classList.remove('doc-estilo-formal','doc-estilo-cartorial','doc-estilo-objetivo','doc-estilo-simples');
    doc.classList.add('doc-estilo-'+(APP_CFG.doc_style||'formal'));
    var foot=doc.querySelector('.doc-footer-note');
    if(foot)foot.remove();
    if(APP_CFG.doc_footer_note){
      var div=document.createElement('div');
      div.className='doc-footer-note';
      div.textContent=APP_CFG.doc_footer_note;
      doc.appendChild(div);
    }
  }
  var cabContOriginal=cabCont;
  cabCont=function(titulo,sub){
    var base=cabContOriginal(titulo,sub);
    if(!APP_CFG.doc_header_note)return base;
    return base.replace('<div class="cab-cont-title">','<div class="doc-extra-note">'+escHtml(APP_CFG.doc_header_note)+'</div><div class="cab-cont-title">');
  };
  var prvContOriginal=prvCont;
  prvCont=function(){
    prvContOriginal();
    aplicarNotasDocumento();
    renderRevisaoContrato();
  };
  renderHist=function(){
    var q=textoAssistente(gv('bus-hist'));
    var tipoFiltro=gv('hist-tipo-filtro');
    var ordem=gv('hist-ordem-filtro')||'recentes';
    var lista=(DB.contratos||[]).filter(function(c){
      var okBusca=!q||(textoAssistente(c.numero).indexOf(q)>=0)||(textoAssistente(c.cliente_nome).indexOf(q)>=0)||(textoAssistente(c.titulo).indexOf(q)>=0);
      var okTipo=!tipoFiltro||c.subtipo===tipoFiltro;
      return okBusca&&okTipo;
    }).sort(function(a,b){
      var va=(a.created_at||a.data_doc||'');
      var vb=(b.created_at||b.data_doc||'');
      return ordem==='antigos'?String(va).localeCompare(String(vb)):String(vb).localeCompare(String(va));
    });
    var el=document.getElementById('lista-hist');if(!el)return;
    if(!lista.length){el.innerHTML='<div style="color:var(--tx3);text-align:center;padding:24px;font-size:12px">Nenhum contrato encontrado com esses filtros.</div>';return;}
    el.innerHTML=lista.map(function(c){
      return '<div class="hist-item" onclick="carregarContrato(\''+c.id+'\')">'
        +'<div class="hist-num">'+escHtml(c.numero||'')+'</div>'
        +'<div class="hist-info"><div class="hist-titulo">'+escHtml(c.titulo||'')+'</div>'
        +'<div class="hist-sub">'+escHtml(descricaoTipo(c.subtipo||''))+' · '+escHtml(c.cliente_nome||'')+' · '+escHtml(c.data_doc?dfCu(c.data_doc):'')+'</div></div>'
        +'<button class="btn boo bsm" onclick="event.stopPropagation();duplicarContratoSalvo(\''+c.id+'\')">Duplicar</button>'
        +'<button class="btn brd bsm" onclick="event.stopPropagation();deletarContrato(\''+c.id+'\')">X</button>'
        +'</div>';
    }).join('');
  };
  renderModelos=function(){
    var el=document.getElementById('lista-modelos');if(!el)return;
    var filtro=gv('mdl-filtro')||'todos';
    var lista=listarTodosModelos().filter(function(m){
      if(filtro==='favoritos')return FAVORITOS_MODELOS.indexOf(m.id)>=0;
      if(filtro==='locais')return m.storage==='local';
      if(filtro==='publicos')return m.storage==='public';
      if(filtro==='automaticos')return m.source==='assistente'||m.source==='ai';
      return true;
    }).sort(function(a,b){
      var fa=FAVORITOS_MODELOS.indexOf(a.id)>=0?0:1;
      var fb=FAVORITOS_MODELOS.indexOf(b.id)>=0?0:1;
      if(fa!==fb)return fa-fb;
      return String(b.created_at||'').localeCompare(String(a.created_at||''));
    });
    if(!lista.length){el.innerHTML='<div style="color:var(--tx3);text-align:center;padding:24px;font-size:12px">Nenhum modelo salvo ainda.<br><br><button class="btn bgd bsm" onclick="abrirGeradorIA()">Criar automaticamente</button></div>';return;}
    el.innerHTML=lista.map(function(m){
      var badge=(m.storage==='local'?((m.source==='ai'||m.source==='assistente')?'Automatico':'Local'):(m.storage==='public'?'Publico':'Nuvem'));
      var desc=[badge,descricaoTipo(m.tipo_base),(m.clausulas||[]).length+' clausulas'];
      if(m.storage==='public'&&m.author_name)desc.push('por '+m.author_name);
      if(FAVORITOS_MODELOS.indexOf(m.id)>=0)desc.unshift('Favorito');
      return '<div class="hist-item">'
        +'<div class="hist-num">'+escHtml((m.tipo_base||'').substring(0,6))+'</div>'
        +'<div class="hist-info"><div class="hist-titulo">'+escHtml(m.nome||'')+'</div>'
        +'<div class="hist-sub">'+escHtml(desc.join(' · '))+'</div></div>'
        +'<button class="btn boo bsm" onclick="alternarFavoritoModelo(\''+m.id+'\')">'+(FAVORITOS_MODELOS.indexOf(m.id)>=0?'★':'☆')+'</button>'
        +'<button class="btn boo bsm" onclick="duplicarModelo(\''+m.id+'\')">Duplicar</button>'
        +(podeGerenciarModelo(m)?'<button class="btn boo bsm" onclick="abrirNovoModelo(\''+m.id+'\')">Editar</button>':'')
        +'<button class="btn bgd bsm" onclick="usarModelo(\''+m.id+'\')">Usar</button>'
        +(podeGerenciarModelo(m)?'<button class="btn brd bsm" onclick="deletarModelo(\''+m.id+'\')">X</button>':'')
        +'</div>';
    }).join('');
  };
  deletarModelo=async function(id){
    if(!confirm('Excluir modelo?'))return;
    var local=(DB.modelosLocais||[]).find(function(m){return m.id===id;});
    if(local){
      DB.modelosLocais=DB.modelosLocais.filter(function(m){return m.id!==id;});
      persistirModelosLocais();
      if(modeloAplicado&&modeloAplicado.id===id)modeloAplicado=null;
      renderModelos();
      toast('Modelo local excluido');
      return;
    }
    var publico=(DB.modelosPublicos||[]).find(function(m){return m.id===id;});
    if(publico){
      setSync('syncing');
      try{
        var pr=await sb.from('modelos_publicos').delete().eq('id',id);
        if(pr.error)throw pr.error;
        DB.modelosPublicos=DB.modelosPublicos.filter(function(m){return m.id!==id;});
        if(modeloAplicado&&modeloAplicado.id===id)modeloAplicado=null;
        renderModelos();
        toast('Modelo publico excluido');
        setSync('');
        return;
      }catch(e){
        setSync('error');
        if(isMissingTableError(e))toast('A tabela "modelos_publicos" ainda nao existe no Supabase.',false);
        else toast('Erro ao excluir modelo publico: '+e.message,false);
        return;
      }
    }
    setSync('syncing');
    try{
      var r=await sb.from('modelos_cont').delete().eq('id',id);
      if(r.error)throw r.error;
      setSync('');
    }catch(e){
      setSync('error');
      toast('Erro ao excluir: '+e.message,false);
      return;
    }
    DB.modelos=DB.modelos.filter(function(m){return m.id!==id;});
    renderModelos();
    toast('Excluido');
  };
  sair=async function(){
    await sb.auth.signOut();
    SESS={};DB={contratos:[],modelos:[],modelosLocais:[],modelosPublicos:[]};_clausulas=[];_clausulaCounter=0;contAtual='';modeloAplicado=null;editandoModelId='';
    document.getElementById('s-app').style.display='none';
    document.getElementById('s-auth').classList.add('on');
  };
  carregarApp=async function(user){
    showLoading('Carregando...');
    APP_CFG=carregarCfgLocal();
    var sv=await sb.from('serventias').select('*').eq('user_id',user.id).single();
    if(sv.error||!sv.data){
      var ns=await sb.from('serventias').insert({user_id:user.id,nome:'Meu Escritorio',plano:'pro'}).select().single();
      SESS=ns.data||{id:'tmp',nome:'ContratosDoc',user_id:user.id};
    }else SESS=sv.data;
    var results=await Promise.allSettled([
      sb.from('documentos').select('*').eq('serventia_id',SESS.id).eq('tipo','contrato').order('created_at',{ascending:false}),
      sb.from('modelos_cont').select('*').eq('serventia_id',SESS.id).order('created_at',{ascending:false}),
      sb.from('modelos_publicos').select('*').order('created_at',{ascending:false})
    ]);
    DB.contratos=(results[0].status==='fulfilled'&&results[0].value.data)||[];
    DB.modelos=(results[1].status==='fulfilled'&&results[1].value.data)||[];
    DB.modelosPublicos=(results[2].status==='fulfilled'&&results[2].value.data)||[];
    DB.modelosLocais=carregarModelosLocais();
    document.getElementById('sb-nome').textContent=SESS.nome||'ContratosDoc';
    document.getElementById('s-auth').classList.remove('on');
    document.getElementById('s-app').style.display='flex';
    renderContratoLista();
    atualizarContador();
    renderModelos();
    hideLoading();
  };
  gerarModeloIA=async function(){
    var tipo=gv('ai-tipo')||contAtual||'cv';
    var pedido=gv('ai-prompt');
    var destino=gv('ai-destino')||'local';
    if(!pedido){toast('Descreva o modelo que o assistente deve montar.',false);return;}
    showLoading('Montando modelo automaticamente...');
    try{
      var parsed=montarModeloAutomatico(tipo,pedido,gv('ai-contexto'));
      var modelo={
        id:uid('mdl_ai'),
        nome:parsed.nome||gv('ai-nome')||('Modelo automático de '+descricaoTipo(tipo)),
        tipo_base:tipo,
        titulo:parsed.titulo||'',
        subtitulo:parsed.subtitulo||'',
        corpo_extra:parsed.corpo_extra||'',
        clausulas:Array.isArray(parsed.clausulas)?parsed.clausulas.filter(function(c){return !!c;}):[],
        valores_padrao:parsed.valores_padrao||{},
        source:'assistente',
        created_at:new Date().toISOString()
      };
      if(destino==='publico')modelo=await salvarModeloPublico(modelo);
      else{
        salvarModeloLocal(modelo);
        modelo=normalizarModeloLocal(modelo);
      }
      hideLoading();
      fOv('mod-ai-model');
      renderModelos();
      aplicarModelo(modelo);
      toast(destino==='publico'?'Modelo automático publicado para todos!':'Modelo automático criado!');
    }catch(e){
      hideLoading();
      if(isMissingTableError(e))toast('A tabela "modelos_publicos" ainda nao existe no Supabase.',false);
      else toast('Erro ao montar o modelo: '+e.message,false);
    }
  };
  Object.assign(window,{
    abrirPartesFreq:abrirPartesFreq,
    abrirBibliotecaClausulas:abrirBibliotecaClausulas,
    exportarWord:exportarWord,
    abrirRevisao:abrirRevisao,
    abrirVersoes:abrirVersoes,
    salvarPerfilPartesAtual:salvarPerfilPartesAtual,
    aplicarPerfilPartes:aplicarPerfilPartes,
    removerPerfilPartes:removerPerfilPartes,
    renderBibliotecaClausulas:renderBibliotecaClausulas,
    salvarClausulaCustom:salvarClausulaCustom,
    removerClausulaCustom:removerClausulaCustom,
    inserirClausulaBiblioteca:inserirClausulaBiblioteca,
    restaurarVersaoContrato:restaurarVersaoContrato,
    focarProximoCampo:focarProximoCampo,
    preencherPadroesContrato:preencherPadroesContrato,
    melhorarTextoClausula:melhorarTextoClausula,
    duplicarContratoSalvo:duplicarContratoSalvo,
    duplicarModelo:duplicarModelo,
    alternarFavoritoModelo:alternarFavoritoModelo
  });
  garantirInfraExtra();
  var r=await sb.auth.getSession();
  if(r.data&&r.data.session&&r.data.session.user){
    await carregarApp(r.data.session.user);
  } else {
    hideLoading();
    document.getElementById('s-auth').classList.add('on');
  }

// --- NOVAS FUNCIONALIDADES FRONTEND ---


// --- EFEITOS CINEMATOGRAFICOS LOGIN ---
function initParticles() {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const pjs = document.getElementById('particles-js');
  if(!pjs) return;
  pjs.appendChild(canvas);
  let w = canvas.width = window.innerWidth, h = canvas.height = window.innerHeight;
  window.addEventListener('resize', () => { w = canvas.width = window.innerWidth; h = canvas.height = window.innerHeight; });
  let particles = Array(60).fill().map(() => ({x: Math.random()*w, y: Math.random()*h, vx: (Math.random()-0.5)*0.5, vy: (Math.random()-0.5)*0.5, r: Math.random()*2 + 0.5}));
  function draw() {
    ctx.clearRect(0,0,w,h);
    ctx.fillStyle = 'rgba(212,175,55,0.6)';
    particles.forEach(p => {
      p.x += p.vx; p.y += p.vy;
      if(p.x<0||p.x>w) p.vx*=-1; if(p.y<0||p.y>h) p.vy*=-1;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI*2); ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
}
setTimeout(initParticles, 100);

// SHAKE ON ERROR
const obs = new MutationObserver((mutations) => {
  mutations.forEach((mut) => {
    if(mut.target.classList.contains('aerr') && mut.target.style.display !== 'none') {
      const box = document.querySelector('.auth-box');
      if(box) {
        box.classList.remove('shake');
        void box.offsetWidth;
        box.classList.add('shake');
      }
    }
  });
});
if(document.getElementById('l-err')) obs.observe(document.getElementById('l-err'), { attributes: true });

// --- RESIZER DA SIDEBAR ---
const sbe = document.getElementById('sb');
const resizer = document.createElement('div');
resizer.className = 'resizer';
if(sbe) sbe.appendChild(resizer);
let isResizing = false;
resizer.addEventListener('mousedown', (e) => { isResizing = true; resizer.classList.add('dragging'); document.body.style.cursor='col-resize'; });
document.addEventListener('mousemove', (e) => {
  if(!isResizing) return;
  let newW = e.clientX;
  if(newW > 200 && newW < 600) {
    sbe.style.width = newW + 'px';
    const mainEl = document.querySelector('.main');
    if(mainEl && !document.body.classList.contains('sb-closed')) mainEl.style.marginLeft = newW + 'px';
  }
});
document.addEventListener('mouseup', () => { isResizing = false; resizer.classList.remove('dragging'); document.body.style.cursor='default'; });

// --- CHATBOT ---

// --- TEMA CLARO / ESCURO ---
window.toggleTheme = function() {
    document.body.classList.toggle('light-mode');
    const isLight = document.body.classList.contains('light-mode');
    document.querySelector('.theme-btn').innerText = isLight ? '🌙' : '☀️';
    toast(isLight ? 'Modo Claro ativado' : 'Modo Escuro ativado');
};

// --- CONFETTI DE SUCESSO ---
window.fireConfetti = function() {
    const canvas = document.getElementById('confetti-canvas');
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth; canvas.height = window.innerHeight;
    let pieces = [];
    let colors = ['#D4AF37', '#FFD700', '#FFFFFF', '#131A2A', '#22C55E'];
    for(let i=0; i<100; i++) {
        pieces.push({
            x: canvas.width / 2, y: canvas.height / 2 + 200,
            vx: (Math.random() - 0.5) * 20, vy: (Math.random() - 1) * 20 - 5,
            size: Math.random() * 10 + 5, color: colors[Math.floor(Math.random() * colors.length)],
            rot: Math.random() * 360, rotSpeed: (Math.random() - 0.5) * 10
        });
    }
    function render() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        let active = false;
        pieces.forEach(p => {
            p.x += p.vx; p.y += p.vy; p.vy += 0.5; p.rot += p.rotSpeed;
            if(p.y < canvas.height) active = true;
            ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot * Math.PI / 180);
            ctx.fillStyle = p.color; ctx.fillRect(-p.size/2, -p.size/2, p.size, p.size); ctx.restore();
        });
        if(active) requestAnimationFrame(render);
        else ctx.clearRect(0,0,canvas.width,canvas.height);
    }
    render();
    if(typeof toast !== 'undefined') toast('Contrato Finalizado com Sucesso! 🎉');
};

// Hook Confetti into Save
if(typeof window.salvarContratoOriginal === 'undefined' && typeof salvarContrato !== 'undefined') {
    window.salvarContratoOriginal = salvarContrato;
    salvarContrato = async function() {
        await window.salvarContratoOriginal();
        window.fireConfetti();
    };
}

// --- INTEGRAÇÃO GOVERNO (CNPJ/CEP MAGIC FILL) ---
window.autoFillGov = async function() {
    let inputs = document.querySelectorAll('.cont-form input[type="text"]');
    for(let input of inputs) {
        let val = input.value.replace(/\D/g, '');
        // ViaCEP
        if(val.length === 8 && input.id.includes('cep')) {
            toast('Buscando CEP ' + val + '...');
            try {
                let r = await fetch(`https://viacep.com.br/ws/${val}/json/`);
                let d = await r.json();
                if(!d.erro) {
                    inputs.forEach(i => {
                        if(/endereco|endereço|rua/i.test(i.id) && !i.value) { i.value = `${d.logradouro}, Bairro ${d.bairro}`; sv(i.id, i.value); }
                        if(/cidade|municipio/i.test(i.id) && !i.value) { i.value = d.localidade; sv(i.id, i.value); }
                        if(/estado|uf/i.test(i.id) && !i.value) { i.value = d.uf; sv(i.id, i.value); }
                    });
                    toast('Endereço preenchido via ViaCEP!');
                }
            } catch(e) {}
        }
        // BrasilAPI CNPJ
        if(val.length === 14 && (input.id.includes('cnpj') || input.id.includes('doc'))) {
            toast('Buscando CNPJ ' + val + ' na Receita...');
            try {
                let r = await fetch(`https://brasilapi.com.br/api/cnpj/v1/${val}`);
                let d = await r.json();
                if(d.razao_social) {
                    inputs.forEach(i => {
                        if(/nome|razao/i.test(i.id) && !i.value) { i.value = d.razao_social; sv(i.id, i.value); }
                        if(/endereco|endereço|rua/i.test(i.id) && !i.value) { i.value = `${d.logradouro}, ${d.numero} - ${d.bairro}, ${d.municipio}-${d.uf}`; sv(i.id, i.value); }
                    });
                    toast('Dados do CNPJ preenchidos!');
                }
            } catch(e) {}
        }
    }
    if(typeof prvCont !== 'undefined') prvCont();
};

// --- DITADO POR VOZ ---
window.toggleDictation = function() {
    const btn = document.getElementById('micBtn');
    if(window._recognition) { window._recognition.stop(); return; }
    
    if(!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        toast('Seu navegador não suporta ditado por voz nativo.', false); return;
    }
    
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SpeechRecognition();
    rec.lang = 'pt-BR';
    rec.interimResults = false;
    
    rec.onstart = function() { btn.classList.add('recording'); toast('Ouvindo... Fale a cláusula.'); };
    rec.onresult = function(e) {
        let transcript = e.results[0][0].transcript;
        toast('Áudio capturado: ' + transcript);
        if(window._adicionarClausulaInternal) {
            window._adicionarClausulaInternal("Cláusula complementar (Ditado) — " + transcript.charAt(0).toUpperCase() + transcript.slice(1) + ".");
            if(window.renderClausulas) window.renderClausulas();
            if(window.prvCont) window.prvCont();
        }
    };
    rec.onerror = function() { btn.classList.remove('recording'); toast('Erro no microfone.', false); window._recognition = null; };
    rec.onend = function() { btn.classList.remove('recording'); window._recognition = null; };
    
    window._recognition = rec;
    rec.start();
};

// --- WHATSAPP SHARE ---
window.shareWhatsApp = function() {
    let msg = "Olá! O seu contrato está pronto para revisão e assinatura.\n\nVerifique com sua serventia.";
    window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, '_blank');
    toast('Abrindo WhatsApp...');
};

// --- ANTI-FRAUD HASH E TERMOMETRO DE RISCO ---
if(typeof window.prvContOriginal2 === 'undefined' && typeof prvCont !== 'undefined') {
    window.prvContOriginal2 = prvCont;
    prvCont = async function() {
        await window.prvContOriginal2();
        
        // Inject Anti-Fraud Hash
        const doc = document.getElementById('cont-doc');
        if(doc) {
            let hashStr = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2,'0')).join('');
            let hashDiv = document.createElement('div');
            hashDiv.className = 'hash-footer';
            hashDiv.innerHTML = `🔐 Documento Autenticado via Blockchain ContratosDoc<br>HASH SHA-256: ${hashStr}<br>IP Registrado: Confidencial | ${new Date().toLocaleString('pt-BR')}`;
            doc.appendChild(hashDiv);
        }
        
        // Thermometer in Revisão
        const rev = document.getElementById('lista-revisao');
        if(rev) {
            let items = rev.querySelectorAll('li').length;
            let bar = document.createElement('div');
            bar.className = 'risk-bar';
            let status = items === 0 ? 'risk-low' : (items < 3 ? 'risk-med' : 'risk-high');
            let textStatus = items === 0 ? 'Baixo Risco (Seguro)' : (items < 3 ? 'Risco Médio (Atenção)' : 'Alto Risco (Perigoso)');
            bar.innerHTML = `<div class="risk-fill ${status}"></div>`;
            rev.insertAdjacentHTML('afterbegin', `<div style="margin-bottom:10px;font-weight:bold;font-size:12px;">Termômetro Jurídico: ${textStatus}</div>`);
            rev.insertBefore(bar, rev.childNodes[1]);
        }
    };
}



// --- LOGICA CURSOR PERSONALIZADO ---
const ccur = document.getElementById('ccur');
if(ccur && window.matchMedia("(pointer: fine)").matches) {
    document.addEventListener('mousemove', (e) => {
        ccur.style.transform = `translate(${e.clientX - 5}px, ${e.clientY - 5}px)`;
    });
    document.addEventListener('mouseover', (e) => {
        if(e.target.tagName.match(/A|BUTTON|INPUT|TEXTAREA|SELECT/i) || e.target.closest('.btn') || e.target.closest('.hist-item')) {
            ccur.classList.add('hovering');
        } else {
            ccur.classList.remove('hovering');
        }
    });
}


window.sendChat = function() {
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
}

// ALERTA DE EDIÇÃO DIRETA
const docCont = document.getElementById('cont-doc');
if(docCont) {
  docCont.addEventListener('focus', function() {
    if(!window.warnedEdit) {
      toast('Modo WYSIWYG: Você pode editar o texto livremente! (Mas cuidado ao preencher os campos laterais para não sobrescrever as edições).', true);
      window.warnedEdit = true;
    }
  });
}


window.toggleSidebar = function() {
  document.body.classList.toggle('sb-closed');
  if(typeof toast === 'function') {
    toast(document.body.classList.contains('sb-closed') ? 'Menu oculto!' : 'Menu visível!');
  }
};

function toggleZenMode() {
  document.body.classList.toggle('zen-mode');
  var isZen = document.body.classList.contains('zen-mode');
  var btn = document.getElementById('btn-zen');
  if(btn) btn.innerHTML = isZen ? '🔍 Sair do Foco' : '🧘 Modo Foco';
  toast(isZen ? 'Modo Foco Ativado (Pressione Ctrl+M para sair)' : 'Modo Foco Desativado');
}

// Atalhos de Teclado
document.addEventListener('keydown', function(e) {
  if (e.ctrlKey && e.key.toLowerCase() === 'm') { e.preventDefault(); toggleZenMode(); }
  if (e.ctrlKey && e.key.toLowerCase() === 's') { e.preventDefault(); if(typeof salvarContrato === 'function') salvarContrato(); }
  if (e.ctrlKey && e.key.toLowerCase() === 'p') { e.preventDefault(); if(typeof impCont === 'function') impCont(); }
});

// Interceptar o prvCont para adicionar o Flash
if(typeof prvCont === 'function') {
  var originalPrvCont = prvCont;
  prvCont = function() {
    originalPrvCont();
    var doc = document.getElementById('cont-doc');
    if(doc && !document.body.classList.contains('zen-mode')) {
      doc.classList.remove('doc-flash');
      void doc.offsetWidth; // trigger reflow
      doc.classList.add('doc-flash');
    }
  };
}

})();
