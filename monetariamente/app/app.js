/* Monetariamente: app de finanças pessoais da Produtivamente.
   Tudo fica no aparelho (localStorage). Nada dos seus números é enviado para nenhum servidor.
   Só a licença (e-mail, CPF e aparelho) é conferida pela internet. */
{
const KEY = 'pfin.v1';
const LKEY = 'pfin.lic', DKEY = 'pfin.dev';
let L = (() => { try { return JSON.parse(localStorage.getItem(LKEY)) || {}; } catch (e) { return {}; } })();
function salvarL() { try { localStorage.setItem(LKEY, JSON.stringify(L)); } catch (e) {} }
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const hoje = () => iso(new Date());
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return iso(d); };
const diffDays = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const ym = s => s.slice(0, 7);
const addMes = (k, n) => { const [y, m] = k.split('-').map(Number); const d = new Date(y, m - 1 + n, 1); return d.getFullYear() + '-' + pad(d.getMonth() + 1); };
const brl = v => (v < 0 ? '-' : '') + 'R$ ' + Math.abs(v).toLocaleString('pt-BR', {minimumFractionDigits: 2, maximumFractionDigits: 2});
const brl0 = v => (v < 0 ? '-' : '') + 'R$ ' + Math.round(Math.abs(v)).toLocaleString('pt-BR');
const curto = v => { const a = Math.abs(v), s = v < 0 ? '-' : ''; return a >= 1e6 ? s + (a / 1e6).toLocaleString('pt-BR', {maximumFractionDigits: 1}) + ' mi' : a >= 1e4 ? s + Math.round(a / 1e3) + ' mil' : a >= 1e3 ? s + (a / 1e3).toLocaleString('pt-BR', {maximumFractionDigits: 1}) + ' mil' : s + Math.round(a); };
const sinal = v => (v > 0 ? '+' : v < 0 ? '-' : '') + 'R$ ' + Math.round(Math.abs(v)).toLocaleString('pt-BR');
const MESC = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const mesC = k => MESC[Number(k.slice(5, 7)) - 1] + '/' + k.slice(2, 4);
const mesNome = k => { const [y, m] = k.split('-').map(Number); return new Date(y, m - 1, 1).toLocaleDateString('pt-BR', {month: 'long', year: 'numeric'}); };
const diaNome = s => pd(s).toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'});
const catOf = id => CATS.find(c => c.id === id) || CATS[CATS.length - 1];
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase().replace(/\s+/g, ' ').trim();
const num = v => { const x = Number(v); return Number.isFinite(x) ? x : 0; };

/* ---------- Estado ---------- */
const novo = () => ({v: 2, ativo: false, demo: false, nome: '', contas: [], tx: [], regras: [], sonhos: [], fixos: [], limites: {}, metaCartoes: 0,
  patrimonio: {itens: [], saldos: {}}, acoes: [], investimentos: [], dividas: [], score: [], milhas: {programas: [], dolar: 0},
  marcas: {assin: {}, dup: {}}, jornada: {inicio: null, feitas: {}, notas: {}}, liberarTudo: false});
let mem = null;
function carregar() { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { return mem; } }
function migrar(d) {
  const x = Object.assign(novo(), d || {});
  if (d && d.pagar && !d.fixos) x.fixos = d.pagar.map(c => ({id: c.id, nome: c.nome, tipo: 'despesa', cat: c.cat, valor: c.valor, dia: c.dia, inicio: '', fim: '', ativo: true, pagos: c.pagos || []}));
  delete x.pagar;
  return x;
}
let S = migrar(carregar());
function salvar() { mem = S; if (LICENCA.url && S.demo && !L.ok) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
/* ---------- Licença (fica separada dos dados, para sobreviver a "Apagar tudo") ---------- */
function aparelho() {
  let d = null; try { d = localStorage.getItem(DKEY); } catch (e) {}
  if (!d) { d = uid() + uid(); try { localStorage.setItem(DKEY, d); } catch (e) {} }
  return d;
}
function apelidoAparelho() {
  const u = navigator.userAgent || '';
  return /iPhone/.test(u) ? 'iPhone' : /iPad/.test(u) ? 'iPad' : /Android/.test(u) ? 'Android' : /Mac/.test(u) ? 'Mac' : /Windows/.test(u) ? 'Windows' : 'Navegador';
}
function cpfOk(c) {
  c = String(c || '').replace(/\D/g, '');
  if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false;
  for (let t = 9; t < 11; t++) { let s = 0; for (let i = 0; i < t; i++) s += Number(c[i]) * (t + 1 - i); if (((s * 10) % 11) % 10 !== Number(c[t])) return false; }
  return true;
}
async function chamarLicenca(dados) {
  const r = await fetch(LICENCA.url, {method: 'POST', headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify(Object.assign({dev: aparelho(), apelido: apelidoAparelho()}, dados))});
  return r.json();
}
const diasDesde = d => d ? (Date.now() - new Date(d).getTime()) / 864e5 : 9999;
async function conferirLicenca() {
  if (!LICENCA.url || !L.ok || diasDesde(L.conf) < 30) return;
  try {
    const r = await chamarLicenca({acao: 'conferir', email: L.email, cpf: L.cpf});
    if (r.ok) { L.conf = new Date().toISOString(); L.nome = r.nome || L.nome; salvarL(); }
    else if (r.cancelada) { L.ok = false; L.msg = r.msg; salvarL(); S.ativo = false; salvar(); render(); }
  } catch (e) {
    if (diasDesde(L.conf) > 60) { L.ok = false; L.msg = 'Conecte o aparelho à internet para conferir a sua licença.'; salvarL(); S.ativo = false; salvar(); render(); }
  }
}

if (LICENCA.url && !L.ok && S.ativo) { S.ativo = false; S.demo = false; }
let V = {tela: 'painel', mes: ym(hoje()), busca: '', volta: null};

/* ---------- Código de ativação (verificação simples, sem servidor) ---------- */
function codigoValido(code) {
  const c = String(code).toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (c.length !== 12) return false;
  let h = 0;
  for (const ch of c.slice(0, 8)) h = (h * 31 + ch.charCodeAt(0)) % 1679616;
  return h.toString(36).toUpperCase().padStart(4, '0') === c.slice(8);
}

/* ---------- Categorias e regras ---------- */
function chave(desc) {
  let s = norm(desc).replace(/^(COMPRA (NO )?(CARTAO|DEBITO|CREDITO)|PAG\*|PAGAMENTO|DEB(ITO)? AUT(OMATICO)?|PIX ENVIADO|PIX RECEBIDO|COMPRA)\s*/, '');
  s = s.replace(/\d{2}\/\d{2}(\/\d{2,4})?/g, ' ').replace(/PARC(ELA)? ?\d+\/\d+/g, ' ').replace(/[*#.\-_/]/g, ' ').replace(/\b\d+\b/g, ' ').replace(/\s+/g, ' ').trim();
  return s.split(' ').filter(w => w.length > 1).slice(0, 2).join(' ') || norm(desc).slice(0, 12);
}
function categorizar(desc, valor) {
  const n = norm(desc);
  for (const r of S.regras) if (n.includes(r.m)) return r.c;
  if (/PAGAMENTO (DE |DA )?FATURA|PAGTO FATURA|PAG FATURA|PAGAMENTO CARTAO|PAGTO CARTAO|PAG CARTAO|DEB(ITO)? AUT(OMATICO)?\.? (DE )?FATURA|FATURA CARTAO/.test(n)) return 'transferencias';
  if (/APLICACAO|APLIC\.? |RESGATE|CONTAMAX|INVEST(IMENTO)? AUTOMATICO|APLIC AUT|RENDE FACIL|\bLCA\b|\bLCI\b|\bCDB\b|\bRDB\b|TESOURO|CORRETORA|DTVM|XP INVEST|BTG|NUINVEST|RICO INVEST|CLEAR CORRETORA|REMUNERACAO APLICACAO|FUNDO DE INVEST|APLICACAO EM FUNDO|PREVIDENCIA|POUPANCA/.test(n)) return 'aportes';
  const rec = REGRAS_PADRAO.find(([c]) => c === 'receitas');
  if (valor > 0 && rec && rec[1].some(w => n.includes(w))) return 'receitas';
  for (const [cat, ws] of REGRAS_PADRAO) {
    if (valor < 0 && cat === 'receitas') continue;
    if (ws.some(w => n.includes(w))) return cat;
  }
  return valor > 0 ? 'receitas' : 'outros';
}

/* ---------- Leitura de arquivos ---------- */
function valorBR(raw) {
  let s = String(raw ?? '').trim();
  if (!s) return NaN;
  let neg = /^\(.*\)$/.test(s) || /^-/.test(s) || /\sD$/i.test(s) || /-$/.test(s);
  s = s.replace(/[R$\s()+]/g, '').replace(/[DC]$/i, '').replace(/-/g, '');
  if (s.includes(',') && s.includes('.')) s = s.lastIndexOf(',') > s.lastIndexOf('.') ? s.replace(/\./g, '').replace(',', '.') : s.replace(/,/g, '');
  else if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const v = parseFloat(s);
  return isNaN(v) ? NaN : (neg ? -v : v);
}
function dataBR(raw) {
  const s = String(raw ?? '').trim();
  let m;
  if ((m = s.match(/^(\d{4})-(\d{2})-(\d{2})/))) return `${m[1]}-${m[2]}-${m[3]}`;
  if ((m = s.match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/))) { let y = m[3].length === 2 ? '20' + m[3] : m[3]; return `${y}-${pad(m[2])}-${pad(m[1])}`; }
  if ((m = s.match(/^(\d{4})(\d{2})(\d{2})/))) return `${m[1]}-${m[2]}-${m[3]}`;
  return null;
}
function lerOFX(t) {
  const tag = (b, n) => { const m = b.match(new RegExp('<' + n + '>([^<\\r\\n]*)', 'i')); return m ? m[1].trim() : ''; };
  const cartao = /<CREDITCARDMSGSRSV1>|<CCSTMTRS>/i.test(t);
  const rows = t.split(/<STMTTRN>/i).slice(1).map(b => ({
    data: dataBR(tag(b, 'DTPOSTED')), desc: tag(b, 'MEMO') || tag(b, 'NAME') || 'Movimento', valor: valorBR(tag(b, 'TRNAMT').replace(',', '.'))
  })).filter(r => r.data && !isNaN(r.valor));
  return {rows, cartao: false, ofxCartao: cartao};
}
function splitCSV(line, sep) {
  const out = []; let cur = '', q = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') { if (q && line[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
    else if (ch === sep && !q) { out.push(cur); cur = ''; }
    else cur += ch;
  }
  out.push(cur);
  return out.map(x => x.trim());
}
function lerCSV(t) {
  const linhas = t.replace(/^\uFEFF/, '').split(/\r?\n/).filter(l => l.trim());
  if (!linhas.length) return {rows: []};
  const amostra = linhas.slice(0, 5).join('\n');
  const conta = c => (amostra.match(new RegExp('\\' + c, 'g')) || []).length;
  const sep = [';', '\t', ','].sort((a, b) => conta(b) - conta(a))[0];
  const tab = linhas.map(l => splitCSV(l, sep));
  let hi = tab.findIndex(r => r.some(c => /data|date/i.test(c)) && r.some(c => /valor|amount|quantia/i.test(c)));
  let di, si, vi, cartao = false;
  if (hi >= 0) {
    const h = tab[hi].map(c => norm(c));
    di = h.findIndex(c => /DATA|DATE/.test(c));
    vi = h.findIndex(c => /VALOR|AMOUNT|QUANTIA|MONTANTE/.test(c));
    si = h.findIndex((c, i) => i !== di && /DESCRI|HISTORICO|TITLE|ESTABELEC|LANCAMENTO|MEMO|NOME|DETALHE/.test(c));
    if (si < 0) si = h.findIndex((c, i) => i !== di && i !== vi);
    cartao = h.includes('TITLE') || h.some(c => /ESTABELECIMENTO/.test(c));
  } else {
    const r0 = tab[0];
    di = r0.findIndex(c => dataBR(c)); vi = r0.findIndex((c, i) => i !== di && !isNaN(valorBR(c)));
    si = r0.findIndex((c, i) => i !== di && i !== vi);
  }
  const rows = tab.slice(hi + 1).map(r => ({data: dataBR(r[di]), desc: r[si] || 'Movimento', valor: valorBR(r[vi])}))
    .filter(r => r.data && !isNaN(r.valor) && !/^SALDO/.test(norm(r.desc)));
  return {rows, cartao};
}
function ler(nome, texto) {
  const r = /<OFX>|OFXHEADER/i.test(texto) || /\.ofx$/i.test(nome) ? lerOFX(texto) : lerCSV(texto);
  return r;
}
async function pdfLinhas(f, maxPag) {
  const pdfjs = await carregarLib('libs/pdf.min.js', 'pdfjsLib');
  pdfjs.GlobalWorkerOptions.workerSrc = 'libs/pdf.worker.min.js';
  const dados = new Uint8Array(await f.arrayBuffer());
  let doc, senha;
  for (let tent = 0; tent < 4; tent++) {
    try { doc = await pdfjs.getDocument({data: dados.slice(), password: senha}).promise; break; }
    catch (e) {
      if (e && e.name === 'PasswordException') {
        senha = prompt(tent ? 'Senha incorreta. Tente de novo (muitos bancos usam os números do CPF):' : 'Este PDF tem senha. Digite a senha do arquivo (muitos bancos usam os números do CPF). Ela fica só neste aparelho.');
        if (senha === null) return null;
        continue;
      }
      throw e;
    }
  }
  if (!doc) return null;
  const linhas = [], meta = [];
  linhas.meta = meta;
  for (let p = 1; p <= Math.min(doc.numPages, maxPag || 30); p++) {
    const tc = await (await doc.getPage(p)).getTextContent(), porY = {};
    for (const it of tc.items) { if (!it.str || !it.str.trim()) continue; const y = Math.round(it.transform[5] / 2) * 2; (porY[y] = porY[y] || []).push([it.transform[4], it.str, it.width || 0]); }
    Object.keys(porY).map(Number).sort((a, b) => b - a).forEach(y => {
      let seg = '', its = [];
      const fecha = () => { if (seg.trim()) { linhas.push(seg.replace(/\s+/g, ' ').trim()); meta.push(its); } seg = ''; its = []; };
      for (const [x, str, w] of porY[y].sort((a, b) => a[0] - b[0])) {
        const ini = /^\s*\d{1,2}[\/.-]\d{1,2}([\/.-]\d{2,4})?(\s|$)/.test(str) || /^\s*\d{1,2}\s+(JAN|FEV|MAR|ABR|MAI|JUN|JUL|AGO|SET|OUT|NOV|DEZ)/i.test(str);
        if (ini && /\d,\d{2}/.test(seg)) fecha();
        seg += ' ' + str; its.push({x: x + w / 2, s: str});
      }
      fecha();
    });
  }
  return linhas;
}
function capNome(n) { n = String(n || '').trim(); return n === n.toUpperCase() ? n.toLowerCase().replace(/(^|\s)(\S)/g, (a, b, c) => b + c.toUpperCase()).replace(/\b(Da|De|Do|Das|Dos|E)\b/g, w => w.toLowerCase()) : n; }
function sugerirNomeConta(t, cartao) {
  const n = norm(t), bancos = [['NUBANK', 'Nubank'], ['NU PAGAMENTOS', 'Nubank'], ['SANTANDER', 'Santander'], ['ITAU', 'Itaú'], ['BRADESCO', 'Bradesco'], ['CAIXA', 'Caixa'], ['BANCO DO BRASIL', 'Banco do Brasil'], ['BANCO INTER', 'Inter'], ['C6 BANK', 'C6'], ['PICPAY', 'PicPay'], ['MERCADO PAGO', 'Mercado Pago'], ['BTG', 'BTG'], ['XP ', 'XP'], ['SICOOB', 'Sicoob'], ['SICREDI', 'Sicredi'], ['NEON', 'Neon'], ['BANCO PAN', 'Pan'], ['NORDESTE', 'Banco do Nordeste']];
  const b = bancos.find(([k]) => n.includes(k));
  return ((cartao ? 'Cartão ' : 'Conta ') + (b ? b[1] : '')).trim();
}
const MESES_PDF = {JAN: 1, FEV: 2, MAR: 3, ABR: 4, MAI: 5, JUN: 6, JUL: 7, AGO: 8, SET: 9, OUT: 10, NOV: 11, DEZ: 12};
function lerExtratoPDF(linhas, nomeArq) {
  const tudo = norm(linhas.join(' ')), hoje = new Date();
  const datasCheias = (tudo.match(/\b\d{1,2}\/\d{1,2}\/20\d{2}\b/g) || []).map(x => { const [d, m, a] = x.split('/').map(Number); return new Date(a, m - 1, d); }).filter(d => d - hoje < 45 * 864e5 && hoje - d < 3 * 365 * 864e5);
  const mesAno = tudo.match(/\b(JANEIRO|FEVEREIRO|MARCO|ABRIL|MAIO|JUNHO|JULHO|AGOSTO|SETEMBRO|OUTUBRO|NOVEMBRO|DEZEMBRO)\s?(?:\/|DE)\s?(20\d{2})\b/);
  const anoBase = mesAno ? +mesAno[2] : datasCheias.length ? new Date(Math.max(...datasCheias)).getFullYear() : hoje.getFullYear();
  const meta = linhas.meta || [];
  let col = null;
  const conta = (re) => (tudo.match(re) || []).length;
  const sinalCartao = conta(/TOTAL DA FATURA|VALOR DA FATURA|VENCIMENTO DA FATURA|PAGAMENTO MINIMO|VALOR MINIMO|LIMITE DE CREDITO|LIMITE DISPONIVEL|LIMITE TOTAL|MELHOR DIA|FATURA DO CARTAO|RESUMO DA FATURA|SUA FATURA|FATURA ATUAL|FECHAMENTO|ENCARGOS|ROTATIVO/g);
  const sinalConta = conta(/EXTRATO|CONTA CORRENTE|SALDO ANTERIOR|SALDO DO DIA|SALDO DISPONIVEL|SALDO EM CONTA|AGENCIA|PIX RECEBIDO|TED RECEBIDA|DEPOSITO/g);
  const cartao = sinalCartao > 0 && sinalCartao >= sinalConta;
  let venc = null;
  const mv = tudo.match(/(?:VENCIMENTO|VENCE EM|VENC\.?)[^0-9]{0,40}(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})/) || tudo.match(/(?:VENCIMENTO|VENCE EM)[\s\S]{0,80}?(\d{1,2})[\/.-](\d{1,2})[\/.-](20\d{2})/);
  if (mv) venc = new Date(mv[3].length === 2 ? 2000 + +mv[3] : +mv[3], +mv[2] - 1, +mv[1]);
  else { const fulls = (tudo.match(/\b\d{1,2}\/\d{1,2}\/20\d{2}\b/g) || []).map(x => { const [d, m, a] = x.split('/').map(Number); return new Date(a, m - 1, d); }).filter(d => d - hoje < 60 * 864e5); if (fulls.length) venc = new Date(Math.max(...fulls)); }
  const DIN = /(?:^|\s)(-)?(?:R\$\s?)?(\d{1,3}(?:\.\d{3})*,\d{2})(\s?-|\s?[DC](?![A-Za-z]))?(?=\s|$)/g;
  const PULA = /^(SALDO|TOTAL|SUBTOTAL|LIMITE|PAGAMENTO MINIMO|VALOR MINIMO|JUROS DO ROTATIVO|DATA$|DATA |HISTORICO|LANCAMENTOS|PAGINA|CPF|AGENCIA$|CONTA$|CONTA CORRENTE$|RESUMO)/;
  const rows = [];
  let algumNeg = false;
  // Extratos com cabeçalho de movimentação (ex.: Santander): só lê dentro da seção da conta e herda a data da linha anterior
  const ehCab = nl => /\bDATA\b/.test(nl) && /DESCRI|HISTORICO|LANCAMENTO/.test(nl) && /MOVIMENT|VALOR|CREDITO|DEBITO|SALDO/.test(nl);
  const temSecao = !cartao && linhas.some(l => ehCab(norm(l)));
  const FIM = /^(SALDOS POR PERIODO|INVESTIMENTOS|POUPANCA|RENDA FIXA|CREDITOS CONTRATADOS|PREVIDENCIA|CAPITALIZACAO|SEGUROS|CARTOES DE CREDITO|FUNDOS DE INVESTIMENTO)\b/;
  const CONT_PULA = /^(PERIODO:|PARA:|DE:|FINAL \d|\d{1,2}\/\d{1,2} \d{1,2}:\d{2}|EXTRATO_|BALP_|PAGINA)/;
  let dentro = !temSecao, acabou = false, dataAtual = null, ultimo = null, ultimoLi = -9, cabDesde = false;
  for (let li = 0; li < linhas.length; li++) {
    const l = linhas[li], nl = norm(l), its = meta[li] || [];
    if (/CREDITO/.test(nl) && /DEBITO/.test(nl) && !/^\d/.test(l)) {
      const ach = re => { const it = its.find(i => re.test(norm(i.s))); return it ? it.x : null; };
      const c = {cred: ach(/CREDITO|ENTRADA/), deb: ach(/DEBITO|SAIDA/), saldo: ach(/SALDO/)};
      if (c.cred != null && c.deb != null) col = c;
      if (temSecao && !acabou && ehCab(nl)) dentro = true;
      continue;
    }
    if (temSecao) {
      if (ehCab(nl)) {
        if (!acabou) dentro = true;
        cabDesde = true;
        const ach = re => { const it = its.find(i => re.test(norm(i.s))); return it ? it.x : null; };
        const mv = ach(/MOVIMENT|VALOR/), sd = ach(/SALDO/);
        if (mv != null && sd != null) col = Object.assign({}, col, {mov: mv, saldo: sd});
        continue;
      }
      if (FIM.test(nl) && dentro) { dentro = false; acabou = true; }
      if (!dentro) continue;
    }
    let m = l.match(/^(\d{1,2})[\/.-](\d{1,2})(?:[\/.-](\d{2,4}))?\s+(.*)$/), dia, mes, ano, resto;
    if (m) { dia = +m[1]; mes = +m[2]; ano = m[3] ? (m[3].length === 2 ? 2000 + +m[3] : +m[3]) : null; resto = m[4]; }
    else if ((m = l.match(/^(\d{1,2})\s+(JAN|FEV|MAR|ABR|MAI|JUN|JUL|AGO|SET|OUT|NOV|DEZ)[A-Z]*\.?(?:\s+(\d{4}))?\s+(.*)$/i))) { dia = +m[1]; mes = MESES_PDF[m[2].toUpperCase()]; ano = m[3] ? +m[3] : null; resto = m[4]; }
    else if (temSecao && dataAtual) { [dia, mes, ano] = dataAtual; resto = l; }
    else continue;
    if (!(dia >= 1 && dia <= 31 && mes >= 1 && mes <= 12)) continue;
    const vals = [...resto.matchAll(DIN)];
    if (!vals.length) {
      // linha de continuação: completa a descrição do movimento anterior
      if (temSecao && ultimo && li === ultimoLi + 1 && !CONT_PULA.test(nl) && !/^\d/.test(l) && ultimo.desc.length < 60) { ultimo.desc = (ultimo.desc + ' ' + l).slice(0, 90); ultimoLi = li; }
      continue;
    }
    if (temSecao && m) dataAtual = [dia, mes, ano];
    let v0 = vals[0];
    if (col && col.mov != null && col.saldo != null) {
      // escolhe o valor que está na coluna de movimento, não na de saldo
      const xDe = v => { const it = its.find(i => i.s.includes(v[2])); return it ? it.x : null; };
      const naMov = vals.find(v => { const x = xDe(v); return x == null || Math.abs(x - col.mov) <= Math.abs(x - col.saldo); });
      if (!naMov) continue; // só saldo nesta linha
      v0 = naMov;
    }
    let neg = !!(v0[1] || (v0[3] && /-|D/i.test(v0[3]))), pos = !!(v0[3] && /C/i.test(v0[3]));
    if (col && col.cred != null && col.deb != null && !neg && !pos) {
      const it = its.find(i => i.s.includes(v0[2]));
      if (it) { const dc = Math.abs(it.x - col.cred), dd = Math.abs(it.x - col.deb), ds = col.saldo != null ? Math.abs(it.x - col.saldo) : 1e9;
        if (ds < dc && ds < dd) continue; // só saldo nesta linha
        if (dd < dc) neg = true; else pos = true; }
    }
    let desc = resto.slice(0, v0.index).replace(/\s+/g, ' ').trim();
    if (!desc && vals.length) desc = resto.replace(DIN, ' ').trim();
    desc = desc.replace(/\s+\d{1,2}\/\d{1,2}$/, ' ').replace(/(\s+\d{4,})+$/, '').replace(/\s+-$/, '').trim() || 'Movimento';
    const parc = resto.match(/\b(\d{1,2})\s?\/\s?(\d{1,2})\b/);
    if (PULA.test(norm(desc))) continue;
    let data;
    if (ano) data = `${ano}-${pad(mes)}-${pad(dia)}`;
    else if (cartao && venc) { let y = venc.getFullYear(); if (new Date(y, mes - 1, dia) > venc) y--; data = `${y}-${pad(mes)}-${pad(dia)}`; }
    else { const y = anoBase; data = `${y}-${pad(mes)}-${pad(dia)}`; if (pd(data) - hoje > 40 * 864e5) data = `${y - 1}-${pad(mes)}-${pad(dia)}`; }
    if (cartao && parc) { const n = +parc[1], tot = +parc[2]; if (n > 1 && n <= tot) { const d0 = pd(data); let d1 = new Date(d0.getFullYear(), d0.getMonth() + n - 1, Math.min(d0.getDate(), 28)); if (venc && d1 > venc) d1 = venc; data = `${d1.getFullYear()}-${pad(d1.getMonth() + 1)}-${pad(d1.getDate())}`; } }
    const valor = valorBR(v0[2]);
    if (!(valor > 0)) continue;
    if (neg) algumNeg = true;
    const novo = {data, desc: desc.slice(0, 90), bruto: valor, neg, pos, parcela: !temSecao && parc ? parc[0].replace(/\s/g, '') : ''};
    cabDesde = false; ultimo = novo; ultimoLi = li;
    rows.push(ultimo);
  }
  if (cartao && rows.length) {
    const MN = ['JANEIRO', 'FEVEREIRO', 'MARCO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];
    const nn = norm(nomeArq || ''), mt = tudo.match(new RegExp('FATURA (?:DE |DO MES DE |REFERENTE A |REF\\.? )?(' + MN.join('|') + ')'));
    let mi = MN.findIndex(m => nn.includes(m)); if (mi < 0 && mt) mi = MN.indexOf(mt[1]);
    let ref = venc;
    if (mi >= 0 && (!ref || ref.getMonth() !== mi)) { let ya = (ref || hoje).getFullYear(); if (!ref && mi > hoje.getMonth() + 1) ya--; ref = new Date(ya, mi, 10); }
    if (!ref) ref = pd(rows.map(r => r.data).sort().pop());
    const fy = ref.getFullYear(), fm = ref.getMonth(), ult = new Date(fy, fm + 1, 0).getDate();
    for (const r of rows) { r.compra = r.data; const dd = Math.min(+r.data.slice(8, 10), ult); r.data = `${fy}-${pad(fm + 1)}-${pad(dd)}`; }
  }
  const iNome = linhas.findIndex(l => /^(NOME|TITULAR|CLIENTE)$/.test(norm(l)));
  const titular = iNome >= 0 && linhas[iNome + 1] && norm(linhas[iNome + 1]).split(' ').length >= 2 ? norm(linhas[iNome + 1]) : '';
  const CRED = /RECEBID|CREDITO|SALARIO|DEPOSITO|ESTORNO|RENDIMENTO|DEVOLU|REEMBOLSO|TED RECEB|DOC RECEB|PIX REC|RESGATE/;
  for (const r of rows) {
    if (cartao) r.valor = r.neg ? -r.bruto : r.bruto; // compra positiva na fatura; o app inverte
    else if (r.neg) r.valor = -r.bruto;
    else if (r.pos || algumNeg) r.valor = r.bruto;
    else r.valor = CRED.test(norm(r.desc)) ? r.bruto : -r.bruto;
    r.marcado = true;
    const nd = norm(r.desc);
    if (/PAGAMENTO (DE |DA )?FATURA|PAGTO FATURA|PAG FATURA|PAGAMENTO RECEBIDO|PAGAMENTO EFETUADO|PAGAMENTO - OBRIGADO|PAGAMENTO OBRIGADO|PAGAMENTO CARTAO|PAGTO CARTAO|PAG CARTAO|DEB(ITO)? AUT(OMATICO)?\.? (DE )?FATURA|FATURA CARTAO/.test(nd)) { r.cat = 'transferencias'; if (cartao) r.marcado = false; }
    else if (!cartao && titular && nd.includes(titular) && !/SALARIO|VENCIMENTO|PROVENTO|REMUNERACAO|HONORARIO/.test(nd)) r.cat = 'transferencias';
    else if (!cartao && /APLICACAO|APLIC\.? |RESGATE|CONTAMAX|INVEST(IMENTO)? AUTOMATICO|APLIC AUT|RENDE FACIL|\bLCA\b|\bLCI\b|\bCDB\b|\bRDB\b|TESOURO|CORRETORA|DTVM|XP INVEST|BTG|NUINVEST|RICO INVEST|CLEAR CORRETORA|REMUNERACAO APLICACAO|FUNDO DE INVEST|APLICACAO EM FUNDO|PREVIDENCIA|POUPANCA/.test(nd)) r.cat = 'aportes';
    else if (!cartao && /TRANSF(ERENCIA)? ENTRE CONTAS|MESMA TITULARIDADE|TRANSFERENCIA PROGRAMADA/.test(nd)) r.cat = 'transferencias';
  }
  return {rows, cartao, pdf: true};
}


/* ---------- Análises ---------- */
const saidas = () => S.tx.filter(t => t.valor < 0 && t.cat !== 'transferencias');
function recorrentes() {
  const g = {};
  for (const t of saidas()) (g[t.k] = g[t.k] || []).push(t);
  const res = [];
  for (const [k, l] of Object.entries(g)) {
    const meses = new Set(l.map(t => ym(t.data)));
    if (meses.size < 2) continue;
    const vals = l.map(t => -t.valor).sort((a, b) => a - b), med = vals[Math.floor(vals.length / 2)];
    const parecidos = l.filter(t => Math.abs(-t.valor - med) <= Math.max(1, med * .03));
    if (new Set(parecidos.map(t => ym(t.data))).size < 2) continue;
    const porMes = {}; for (const t of parecidos) porMes[ym(t.data)] = (porMes[ym(t.data)] || 0) + 1;
    const cs = Object.values(porMes).sort((a, b) => a - b);
    if (cs[Math.floor((cs.length - 1) / 2)] > 1) continue; // compra frequente, não assinatura
    if (parecidos.length < l.length * .6) continue; // valores variam demais
    const ult = l.map(t => t.data).sort().pop();
    res.push({k, desc: l[l.length - 1].desc, cat: l[0].cat, mensal: med, anual: med * 12, ult, meses: meses.size, fixa: ['moradia', 'educacao'].includes(l[0].cat)});
  }
  return res.sort((a, b) => b.anual - a.anual);
}
function duplicadas() {
  const l = saidas().slice().sort((a, b) => a.data < b.data ? -1 : 1), res = [];
  for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
    if (diffDays(l[i].data, l[j].data) > 3) break;
    if (l[i].k === l[j].k && Math.abs(l[i].valor - l[j].valor) < .005) {
      const id = l[i].id + '_' + l[j].id;
      if (!S.marcas.dup[id]) res.push({id, a: l[i], b: l[j]});
    }
  }
  return res;
}
function tarifas(meses = 3) {
  const desde = ym(addDays(hoje(), -31 * meses));
  return S.tx.filter(t => t.cat === 'tarifas' && ym(t.data) >= desde).reduce((s, t) => s - t.valor, 0);
}

/* ---------- Jornada ---------- */
function diaLiberado() {
  if (S.liberarTudo) return 21;
  if (!S.jornada.inicio) return 1;
  return Math.max(1, Math.min(21, diffDays(S.jornada.inicio, hoje()) + 1));
}
function sequencias() {
  const dias = [...new Set(Object.values(S.jornada.feitas))].sort();
  let max = 0, cur = 0, prev = null;
  for (const d of dias) { cur = prev && diffDays(prev, d) === 1 ? cur + 1 : 1; max = Math.max(max, cur); prev = d; }
  const atual = prev && diffDays(prev, hoje()) <= 1 ? cur : 0;
  return {atual, max};
}
function pontos() {
  let p = 0;
  for (const [n, d] of Object.entries(S.jornada.feitas)) {
    p += 10;
    if (S.jornada.inicio && d <= addDays(S.jornada.inicio, n - 1)) p += 5;
  }
  return p;
}
function conquistas() {
  const f = S.jornada.feitas, has = n => !!f[n], range = (a, b) => { for (let i = a; i <= b; i++) if (!f[i]) return false; return true; };
  return {
    passo: has(1), import: S.tx.some(t => t.origem === 'arquivo'), semana1: range(1, 7),
    cacador: Object.keys(S.marcas.assin).length > 0, olho: has(10), semana2: range(8, 14),
    sonho: S.sonhos.length > 0, seq7: sequencias().max >= 7, total: range(1, 21)
  };
}

/* ---------- Interface: utilidades ---------- */
function toast(msg) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg;
  document.body.appendChild(d); setTimeout(() => d.remove(), 2600);
}
function sheet(html, onReady) {
  fechar();
  const bg = document.createElement('div'); bg.className = 'sheetbg'; bg.id = 'sheet';
  bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  bg.addEventListener('click', e => { if (e.target === bg || e.target.closest('[data-fechar]')) fechar(); });
  document.body.appendChild(bg);
  onReady && onReady(bg.querySelector('.sheet'));
}
function fechar() { $('#sheet')?.remove(); }
function ir(tela, volta) { V.tela = tela; V.volta = volta || null; fechar(); render(); window.scrollTo(0, 0); }
const ICON = {
  painel: '<path d="M4 13h6V4H4zm0 7h6v-5H4zm10 0h6V11h-6zm0-16v5h6V4z" fill="currentColor"/>',
  movimentos: '<path d="M4 6h16M4 12h16M4 18h10" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round"/>',
  raiox: '<circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2" fill="none"/><path d="M16 16l4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  jornada: '<path d="M12 3l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.3 6.8 19.1l1-5.8L3.5 9.2l5.9-.8z" fill="currentColor"/>',
  mais: '<circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/>',
  medalha: '<circle cx="12" cy="14" r="6" stroke="currentColor" stroke-width="2" fill="none"/><path d="M8 3l2.5 5M16 3l-2.5 5" stroke="currentColor" stroke-width="2"/><path d="M12 11l1 2.2 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z" fill="currentColor"/>'
};
const svg = n => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
const TABS = [['painel', 'Início'], ['movimentos', 'Movimentos'], ['raiox', 'Raio-X'], ['jornada', 'Desafio'], ['mais', 'Mais']];
const TITULOS = {importar: 'Importar extrato ou fatura', sonhos: 'Sonhos e reservas', fixos: 'Contas e receitas', metas: 'Metas e limites',
  contasbanco: 'Contas e cartões', backup: 'Cópia de segurança', manual: 'Manual de uso', faq: 'Perguntas frequentes', guia: 'Guia de cobrança indevida',
  instalar: 'Instalar na tela inicial', ajustes: 'Ajustes', regras: 'Categorias aprendidas', patrimonio: 'Patrimônio', acoes: 'Plano de ação', historico: 'Histórico mês a mês', dividas: 'Dívidas e empréstimos', investimentos: 'Investimentos', score: 'Score de crédito', milhas: 'Milhas e pontos'};

/* ---------- Render principal ---------- */
function render() {
  const app = $('#app');
  if (!S.ativo && L.ok) { S.ativo = true; S.jornada.inicio = S.jornada.inicio || hoje(); salvar(); }
  if (!S.ativo) { app.innerHTML = telaAtivacao(); ligarAtivacao(); return; }
  const tab = TABS.some(t => t[0] === V.tela);
  const titulo = tab ? (V.tela === 'painel' ? NOME.app : V.tela === 'jornada' ? NOME.jornada : TABS.find(t => t[0] === V.tela)[1]) : TITULOS[V.tela];
  const sub = V.tela === 'painel' ? (S.demo ? 'Dados de exemplo' : (S.nome ? 'Olá, ' + esc(capNome(S.nome)) : NOME.assinatura)) : '';
  app.innerHTML = `
    <header class="top">${tab ? '<img src="icones/marca.png" alt="">' : `<button data-voltar aria-label="Voltar">‹ Voltar</button>`}
      <div class="t">${esc(titulo)}${sub ? `<small>${sub}</small>` : ''}</div></header>
    <main id="tela">${TELAS[V.tela]()}</main>
    ${['painel', 'movimentos'].includes(V.tela) ? '<button class="fab" data-novo aria-label="Lançar movimento">+</button>' : ''}
    <nav class="tabs">${TABS.map(([id, n]) => `<button data-tab="${id}" class="${V.tela === id || (!tab && id === (V.volta || 'mais')) ? 'on' : ''}">${svg(id)}${n}</button>`).join('')}</nav>`;
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => ir(b.dataset.tab));
  app.querySelector('[data-voltar]')?.addEventListener('click', () => ir(V.volta || 'mais'));
  app.querySelector('[data-novo]')?.addEventListener('click', () => editarTx());
  LIGAR[V.tela] && LIGAR[V.tela]($('#tela'));
}

/* ---------- Ativação ---------- */
function telaAtivacao() {
  return `<div class="welcome"><img src="icones/marca.png" alt="">
    <h1>${esc(NOME.app)}</h1>
    <p>Seu dinheiro organizado, com tudo guardado só no seu aparelho. Entre com o e-mail e o CPF usados na compra.</p>
    <form id="fa"><input id="em" type="email" autocomplete="email" placeholder="Seu e-mail" aria-label="E-mail da compra">
      <input id="cpf" inputmode="numeric" autocomplete="off" placeholder="Seu CPF" aria-label="CPF da compra" style="margin-top:10px">
      <div class="err" id="erro">${L.msg ? esc(L.msg) : ''}</div>
      <button class="btn full" id="at">Ativar</button>
      <p class="small" style="margin:10px 0 0;opacity:.85">A licença vale para ${LICENCA.aparelhos} aparelhos. Seus dados financeiros não saem deste aparelho.</p>
      ${LICENCA.url ? '' : '<p class="small" style="margin:6px 0 0;opacity:.85">Prévia: a ativação aceita qualquer CPF válido.</p>'}
      <button type="button" class="btn sec full" id="demo">Ver com dados de exemplo</button>
      <a class="small" href="${LICENCA.suporte}" target="_blank" rel="noopener" style="display:block;margin-top:12px;color:inherit">Precisa de ajuda? Fale com o suporte</a></form></div>`;
}
function ligarAtivacao() {
  const cpfI = $('#cpf');
  cpfI.oninput = () => { const d = cpfI.value.replace(/\D/g, '').slice(0, 11); cpfI.value = d.replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d)/, '$1.$2').replace(/(\d{3})(\d{1,2})$/, '$1-$2'); };
  $('#fa').onsubmit = async e => {
    e.preventDefault();
    const email = $('#em').value.trim().toLowerCase(), cpf = cpfI.value.replace(/\D/g, ''), er = $('#erro'), bt = $('#at');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { er.textContent = 'Confira o e-mail.'; return; }
    if (!cpfOk(cpf)) { er.textContent = 'Confira o CPF.'; return; }
    let nome = '';
    if (LICENCA.url) {
      bt.disabled = true; bt.textContent = 'Conferindo...'; er.textContent = '';
      try {
        const r = await chamarLicenca({acao: 'ativar', email, cpf});
        if (!r.ok) { er.textContent = r.msg || 'Não foi possível ativar.'; bt.disabled = false; bt.textContent = 'Ativar'; return; }
        nome = r.nome || '';
      } catch (x) { er.textContent = 'Sem conexão. Para ativar, o aparelho precisa estar na internet.'; bt.disabled = false; bt.textContent = 'Ativar'; return; }
    }
    L = {ok: true, email, cpf, nome, conf: new Date().toISOString()}; salvarL();
    S.ativo = true; S.demo = false; S.jornada.inicio = S.jornada.inicio || hoje(); if (!S.nome && nome) S.nome = capNome(nome.split(' ')[0]); salvar(); ir('painel');
    sheet(`<h3>Bem-vindo!</h3>${nome ? `<p class="small mute">Licença de ${esc(nome)}</p>` : ''}<p>Como você quer ser chamado?</p><input class="i" id="nm" placeholder="Seu primeiro nome" value="${esc(S.nome)}">
      <div class="actions"><button class="btn" id="ok">Começar</button></div>`, el => el.querySelector('#ok').onclick = () => { S.nome = el.querySelector('#nm').value.trim(); salvar(); fechar(); render(); });
  };
  $('#demo').onclick = () => { carregarExemplo(); ir('painel'); toast('Você está vendo dados de exemplo'); };
}


function resumoMes(k) {
  const cartoes = new Set(S.contas.filter(c => c.tipo === 'cartao').map(c => c.id));
  const l = S.tx.filter(t => ym(t.data) === k && t.cat !== 'transferencias' && t.cat !== 'aportes');
  const guardado = S.tx.filter(t => ym(t.data) === k && t.cat === 'aportes').reduce((s, t) => s - t.valor, 0);
  const ent = l.filter(t => t.valor > 0).reduce((s, t) => s + t.valor, 0);
  const sai = l.filter(t => t.valor < 0).reduce((s, t) => s - t.valor, 0);
  const cart = l.filter(t => t.valor < 0 && cartoes.has(t.conta)).reduce((s, t) => s - t.valor, 0);
  const extra = l.filter(t => t.valor < 0 && t.extra).reduce((s, t) => s - t.valor, 0);
  const porCat = {};
  for (const t of l) if (t.valor < 0) porCat[t.cat] = (porCat[t.cat] || 0) - t.valor;
  return {ent, sai, saldo: ent - sai, taxa: ent ? (ent - sai) / ent * 100 : 0, cart, extra, porCat, n: l.length, guardado};
}
const CLASSES = [['investimento', 'Investimentos e reservas'], ['bem', 'Bens'], ['divida', 'Dívidas']];
function saldosAte(k) {
  const ms = Object.keys(S.patrimonio.saldos).filter(m => m <= k).sort();
  return ms.length ? {mes: ms[ms.length - 1], v: S.patrimonio.saldos[ms[ms.length - 1]]} : null;
}
function patrimonioMes(k) {
  const s = saldosAte(k), dv = S.dividas.filter(d => !d.criado || d.criado <= k), im = invMes(k);
  if (!s && !dv.length && !S.investimentos.some(x => !x.criado || x.criado <= k)) return null;
  const tot = {investimento: 0, bem: 0, divida: 0};
  if (s) for (const it of S.patrimonio.itens) tot[it.classe] += num(s.v[it.id]);
  tot.divida += dv.reduce((a, d) => a + saldoDivida(d, k), 0) + im.divida;
  tot.investimento += im.fin; tot.bem += im.bens;
  return {mes: s ? s.mes : k, inv: tot.investimento, bens: tot.bem, div: tot.divida, liq: tot.investimento + tot.bem - tot.divida};
}
function mesesHist(n) {
  const fim = ym(hoje()), out = [];
  for (let i = n - 1; i >= 0; i--) out.push(addMes(fim, -i));
  return out;
}
const fixoAtivo = (f, k) => f.ativo !== false && (!f.inicio || k >= f.inicio) && (!f.fim || k <= f.fim);
const FORMAS = [['boleto', 'Boleto ou DDA'], ['debito', 'Débito automático'], ['pix', 'Pix ou transferência'], ['cartao', 'Cartão de crédito'], ['dinheiro', 'Dinheiro ou lotérica']];
const formaNome = f => (FORMAS.find(x => x[0] === f) || ['', ''])[1];
const cartoesL = () => S.contas.filter(c => c.tipo === 'cartao');
function faturaCartao(c, k) {
  // compras do cartão lançadas no mês da fatura (a importação de fatura já põe tudo no mês do vencimento)
  const imp = S.tx.filter(t => t.conta === c.id && ym(t.data) === k && t.cat !== 'transferencias');
  return -imp.reduce((s, t) => s + t.valor, 0) + (imp.some(t => t.origem !== 'fixo') ? 0 : S.fixos.filter(f => f.tipo === 'despesa' && f.forma === 'cartao' && f.cartao === c.id && fixoAtivo(f, k) && !(f.pagos || []).includes(k)).reduce((s, f) => s + num(f.valor), 0));
}
function contasDoMes(k) {
  // despesas fixas (menos as pagas no cartão, que entram na fatura) e faturas dos cartões com vencimento
  k = k || ym(hoje());
  const [y, m] = k.split('-').map(Number), last = new Date(y, m, 0).getDate(), h = hoje(), res = [];
  for (const c of S.fixos) {
    if (c.tipo !== 'despesa' || !fixoAtivo(c, k) || c.forma === 'cartao') continue;
    const venc = `${k}-${pad(Math.min(c.dia || 1, last))}`;
    res.push({id: c.id, nome: c.nome, valor: num(c.valor), variavel: !!c.variavel, forma: c.forma || 'boleto', venc, dias: diffDays(h, venc), pago: (c.pagos || []).includes(k), auto: (c.pagosAuto || []).includes(k), tipo: 'fixo'});
  }
  for (const c of cartoesL()) {
    if (!c.vence) continue;
    const venc = `${k}-${pad(Math.min(c.vence, last))}`;
    res.push({id: 'cartao:' + c.id, nome: 'Fatura ' + c.nome, valor: faturaCartao(c, k), forma: 'fatura', venc, dias: diffDays(h, venc), pago: (c.pagos || []).includes(k), auto: (c.pagosAuto || []).includes(k), tipo: 'fatura'});
  }
  return res.sort((a, b) => a.venc < b.venc ? -1 : a.venc > b.venc ? 1 : 0);
}
function proximasContas(n) {
  return contasDoMes().filter(c => !c.pago && c.dias <= n).sort((a, b) => a.dias - b.dias);
}
function baixaAutomatica(k) {
  // marca como paga ou recebida a conta que já apareceu no extrato do mês (nome parecido ou mesmo valor perto do dia)
  k = k || ym(hoje()); let n = 0;
  const [y, m] = k.split('-').map(Number), last = new Date(y, m, 0).getDate();
  const txm = S.tx.filter(t => ym(t.data) === k && t.origem !== 'fixo');
  const usados = new Set();
  const palavras = nm => norm(nm).split(' ').filter(w => w.length > 3 && !['CONTA', 'FATURA', 'PAGAMENTO', 'MENSAL'].includes(w));
  for (const c of S.fixos) {
    if (!fixoAtivo(c, k) || (c.pagos || []).includes(k) || c.forma === 'cartao') continue;
    const sinal = c.tipo === 'receita' ? 1 : -1, dia = Math.min(c.dia || 1, last), ws = palavras(c.nome), v = num(c.valor);
    const t = txm.find(t => !usados.has(t.id) && Math.sign(t.valor) === sinal && (
      (ws.length && ws.some(w => norm(t.desc).includes(w)) && (!v || c.variavel || Math.abs(Math.abs(t.valor) - v) <= Math.max(5, v * .25))) ||
      (v && Math.abs(Math.abs(t.valor) - v) <= Math.max(1, v * .02) && Math.abs(Number(t.data.slice(8)) - dia) <= 6)));
    if (t) { usados.add(t.id); c.pagos = (c.pagos || []).concat(k); c.pagosAuto = (c.pagosAuto || []).concat(k); n++; }
  }
  const pagCart = txm.filter(t => t.valor < 0 && /PAGAMENTO (DE |DA )?FATURA|PAGTO FATURA|PAG FATURA|PAGAMENTO CARTAO|PAGTO CARTAO|DEB(ITO)? AUT(OMATICO)?\.? (DE )?FATURA|FATURA CARTAO/.test(norm(t.desc)));
  const cs = cartoesL().filter(c => c.vence && !(c.pagos || []).includes(k));
  for (const c of cs) {
    const ws = palavras(c.nome).filter(w => w !== 'CARTAO');
    const t = pagCart.find(t => !usados.has(t.id) && (cs.length === 1 || ws.some(w => norm(t.desc).includes(w))));
    if (t) { usados.add(t.id); c.pagos = (c.pagos || []).concat(k); c.pagosAuto = (c.pagosAuto || []).concat(k); n++; }
  }
  return n;
}
function marcarConta(id, k) {
  k = k || ym(hoje());
  if (id.startsWith('cartao:')) {
    const c = S.contas.find(x => x.id === id.slice(7)); if (!c) return false;
    c.pagos = c.pagos || [];
    if (c.pagos.includes(k)) { c.pagos = c.pagos.filter(m => m !== k); c.pagosAuto = (c.pagosAuto || []).filter(m => m !== k); return false; }
    c.pagos.push(k); return true;
  }
  const f = S.fixos.find(x => x.id === id); if (!f) return false;
  f.pagosAuto = (f.pagosAuto || []).filter(m => m !== k);
  return marcarFixo(f, k);
}
function linkGoogleAgenda(nome, dia, nota) {
  // lembrete mensal às 9h da véspera do vencimento; dia 1 vira o último dia do mês anterior
  const pd2 = n => String(n).padStart(2, '0'), agora = new Date();
  const vespera = dia > 1 ? dia - 1 : -1;
  let y = agora.getFullYear(), m = agora.getMonth();
  const diaEm = (yy, mm) => vespera === -1 ? new Date(yy, mm + 1, 0).getDate() : Math.min(vespera, new Date(yy, mm + 1, 0).getDate());
  let d = new Date(y, m, diaEm(y, m), 9);
  if (d < agora) { m++; if (m > 11) { m = 0; y++; } d = new Date(y, m, diaEm(y, m), 9); }
  const f = x => `${x.getFullYear()}${pd2(x.getMonth() + 1)}${pd2(x.getDate())}T${pd2(x.getHours())}${pd2(x.getMinutes())}00`;
  const fim = new Date(d.getTime() + 15 * 60000);
  const p = new URLSearchParams({action: 'TEMPLATE', text: 'Amanhã vence: ' + nome, dates: f(d) + '/' + f(fim), details: nota, recur: 'RRULE:FREQ=MONTHLY;BYMONTHDAY=' + vespera,
    ctz: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Sao_Paulo'});
  return 'https://calendar.google.com/calendar/render?' + p.toString();
}
function lembretesLista() {
  const l = [];
  for (const c of S.fixos) if (c.tipo === 'despesa' && c.ativo !== false && c.lembrar !== false && c.forma !== 'cartao') l.push({nome: c.nome, dia: c.dia || 1, nota: (c.valor ? 'Valor ' + brl(c.valor) + '. ' : '') + formaNome(c.forma || 'boleto') + '. Monetariamente'});
  for (const c of cartoesL()) if (c.vence) l.push({nome: 'fatura ' + c.nome, dia: c.vence, nota: 'Fatura do cartão. Monetariamente'});
  return l.sort((a, b) => a.dia - b.dia);
}
function calendarioICS() {
  const lin = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Produtivamente//Monetariamente//PT', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  const hj = hoje().replace(/-/g, ''), st = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z';
  const esc2 = t => String(t).replace(/[\\,;]/g, m => '\\' + m).replace(/\n/g, ' ');
  const ev = (uid, titulo, dia, nota) => {
    const d = Math.min(dia || 1, 28), ini = hoje().slice(0, 8) + pad(d);
    const rr = dia > 28 ? 'RRULE:FREQ=MONTHLY;BYMONTHDAY=' + (dia >= 31 ? -1 : dia) : 'RRULE:FREQ=MONTHLY;BYMONTHDAY=' + d;
    lin.push('BEGIN:VEVENT', 'UID:' + uid + '@monetariamente', 'DTSTAMP:' + st, 'DTSTART;VALUE=DATE:' + ini.replace(/-/g, ''), rr, 'SUMMARY:' + esc2(titulo), 'DESCRIPTION:' + esc2(nota),
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + esc2(titulo), 'TRIGGER:-PT15H', 'END:VALARM', 'END:VEVENT');
  };
  let n = 0;
  for (const c of S.fixos) if (c.tipo === 'despesa' && c.ativo !== false && c.lembrar !== false && c.forma !== 'cartao') { ev('fixo-' + c.id, 'Vence: ' + c.nome, c.dia, (c.valor ? 'Valor ' + brl(c.valor) + '. ' : '') + formaNome(c.forma || 'boleto') + '. Monetariamente'); n++; }
  for (const c of cartoesL()) if (c.vence) { ev('cartao-' + c.id, 'Vence: fatura ' + c.nome, c.vence, 'Fatura do cartão. Monetariamente'); n++; }
  lin.push('END:VCALENDAR');
  return {txt: lin.join('\r\n'), n};
}
function marcarFixo(c, k) {
  c.pagos = c.pagos || [];
  if (c.pagos.includes(k)) { c.pagos = c.pagos.filter(m => m !== k); S.tx = S.tx.filter(t => !(t.fixo === c.id && ym(t.data) === k)); return false; }
  c.pagos.push(k);
  const ck = chave(c.nome);
  const ja = S.tx.some(t => ym(t.data) === k && t.k === ck && Math.abs(Math.abs(t.valor) - c.valor) < 1);
  if (!ja && c.valor > 0) {
    const [y, m] = k.split('-').map(Number), dia = Math.min(c.dia || 1, new Date(y, m, 0).getDate());
    S.tx.push({id: uid(), data: `${k}-${pad(dia)}`, desc: c.nome, valor: c.tipo === 'receita' ? c.valor : -c.valor, cat: c.cat, k: ck, conta: c.forma === 'cartao' && c.cartao ? c.cartao : '', origem: 'fixo', fixo: c.id});
  }
  return true;
}

/* ---------- Gráficos (SVG simples) ---------- */
const CW = 360, CH = 190, ML = 40, MB = 22, MT = 10;
function eixo(lo, hi) {
  const span = hi - lo || 1, step0 = span / 4, p = Math.pow(10, Math.floor(Math.log10(step0))), f = step0 / p;
  const step = (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
  const a = Math.floor(lo / step) * step, b = Math.ceil(hi / step) * step, t = [];
  for (let v = a; v <= b + step / 2; v += step) t.push(v);
  return {a, b, t, y: v => CH - MB - (v - a) / (b - a || 1) * (CH - MB - MT)};
}
function grade(E) {
  return E.t.map(v => `<line x1="${ML}" x2="${CW - 4}" y1="${E.y(v)}" y2="${E.y(v)}" class="gl"/><text x="${ML - 5}" y="${E.y(v) + 3.5}" text-anchor="end" class="gt">${curto(v)}</text>`).join('');
}
function grafBarras(meses, series, linha) {
  const vals = meses.flatMap(m => series.map(s => m[s.k]).concat(linha ? [m[linha.k]] : []));
  const E = eixo(Math.min(0, ...vals), Math.max(1, ...vals));
  const bw = (CW - ML - 6) / meses.length, gw = bw * .72 / series.length;
  let h = grade(E);
  meses.forEach((m, i) => {
    const x0 = ML + i * bw + bw * .14;
    series.forEach((s, j) => { const v = m[s.k], y = E.y(Math.max(0, v)), hh = Math.abs(E.y(v) - E.y(0));
      h += `<rect x="${x0 + j * gw}" y="${y}" width="${gw - 1}" height="${Math.max(.5, hh)}" fill="${s.c}" rx="1.5"><title>${esc(s.n)} ${mesC(m.mes)}: ${brl0(v)}</title></rect>`; });
    h += `<text x="${ML + i * bw + bw / 2}" y="${CH - 6}" text-anchor="middle" class="gt">${mesC(m.mes)}</text>`;
  });
  if (linha) {
    const pts = meses.map((m, i) => `${ML + i * bw + bw / 2},${E.y(m[linha.k])}`).join(' ');
    h += `<polyline points="${pts}" fill="none" stroke="${linha.c}" stroke-width="2"/>` + meses.map((m, i) => `<circle cx="${ML + i * bw + bw / 2}" cy="${E.y(m[linha.k])}" r="3" fill="${linha.c}"><title>${esc(linha.n)} ${mesC(m.mes)}: ${brl0(m[linha.k])}</title></circle>`).join('');
  }
  return `<svg class="ch" viewBox="0 0 ${CW} ${CH}" role="img">${h}</svg>`;
}
function grafLinhas(meses, series) {
  const vals = meses.flatMap(m => series.map(s => m[s.k]).filter(v => v != null));
  if (!vals.length) return '';
  const E = eixo(Math.min(0, ...vals), Math.max(1, ...vals));
  const bw = (CW - ML - 6) / meses.length;
  let h = grade(E);
  meses.forEach((m, i) => { h += `<text x="${ML + i * bw + bw / 2}" y="${CH - 6}" text-anchor="middle" class="gt">${mesC(m.mes)}</text>`; });
  for (const s of series) {
    const pts = meses.map((m, i) => m[s.k] == null ? null : [ML + i * bw + bw / 2, E.y(m[s.k]), m]).filter(Boolean);
    h += `<polyline points="${pts.map(p => p[0] + ',' + p[1]).join(' ')}" fill="none" stroke="${s.c}" stroke-width="2.2"/>` + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.2" fill="${s.c}"><title>${esc(s.n)} ${mesC(p[2].mes)}: ${brl0(p[2][s.k])}</title></circle>`).join('');
  }
  return `<svg class="ch" viewBox="0 0 ${CW} ${CH}" role="img">${h}</svg>`;
}
function grafMeta(meses, k, meta) {
  const vals = meses.map(m => m[k]).concat(meta ? [meta] : []);
  const E = eixo(0, Math.max(1, ...vals));
  const bw = (CW - ML - 6) / meses.length;
  let h = grade(E);
  meses.forEach((m, i) => { const v = m[k], over = meta && v > meta;
    h += `<rect x="${ML + i * bw + bw * .2}" y="${E.y(v)}" width="${bw * .6}" height="${Math.max(.5, E.y(0) - E.y(v))}" fill="${over ? 'var(--out)' : 'var(--navy2)'}" rx="1.5"><title>${mesC(m.mes)}: ${brl0(v)}</title></rect>
      <text x="${ML + i * bw + bw / 2}" y="${CH - 6}" text-anchor="middle" class="gt">${mesC(m.mes)}</text>`; });
  if (meta) h += `<line x1="${ML}" x2="${CW - 4}" y1="${E.y(meta)}" y2="${E.y(meta)}" stroke="var(--gold2)" stroke-width="2" stroke-dasharray="5 4"/>`;
  return `<svg class="ch" viewBox="0 0 ${CW} ${CH}" role="img">${h}</svg>`;
}
const leg = itens => `<div class="leg">${itens.map(([n, c, tr]) => `<span><i style="background:${tr ? 'none' : c};${tr ? `border-top:2px dashed ${c};height:0;width:14px;border-radius:0` : ''}"></i>${n}</span>`).join('')}</div>`;

/* ---------- Telas ---------- */
const TELAS = {}, LIGAR = {};

TELAS.painel = () => {
  const r = resumoMes(V.mes), ant = resumoMes(addMes(V.mes, -1)), p = patrimonioMes(V.mes), pa = patrimonioMes(addMes(V.mes, -1));
  const hist = mesesHist(6).map(m => { const x = resumoMes(m), q = patrimonioMes(m); return {mes: m, ent: x.ent, sai: x.sai, saldo: x.saldo, cart: x.cart, liq: q ? q.liq : null, inv: q ? q.inv : null}; });
  const cats = Object.entries(r.porCat).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...cats.map(c => Math.max(c[1], S.limites[c[0]] || 0)));
  const rec = recorrentes().filter(x => !x.fixa), dup = duplicadas(), vence = proximasContas(7);
  const dl = diaLiberado(), prox = MISSOES.findIndex((m, i) => i < dl && !S.jornada.feitas[i + 1]);
  const acoesP = S.acoes.filter(a => a.status !== 'Feito');
  const tile = (k, v, sub, cls = '', ir = '') => `<div class="tile" ${ir ? `data-ir="${ir}"` : ''}><div class="k">${k}</div><div class="v ${cls}">${v}</div><div class="sub">${sub || '&nbsp;'}</div></div>`;
  return `${S.demo && LICENCA.url && !L.ok ? `<section class="card" style="border:2px solid var(--gold)"><b>Você está vendo uma demonstração.</b><p class="small" style="margin:4px 0 8px">Os dados de exemplo não ficam salvos. Para usar com os seus números, ative a sua licença.</p><button class="btn full" id="vlic">Ativar minha licença</button></section>` : ''}
  <div class="acts"><button class="btn" data-ir="importar">${svgI('up')}Importar extrato ou fatura</button><button class="btn sec" data-novo2>+ Lançar à mão</button></div>
  <div class="month"><button data-m="-1" aria-label="Mês anterior">‹</button><b>${mesNome(V.mes)}</b><button data-m="1" aria-label="Próximo mês">›</button></div>
  ${r.n ? `<p class="frase">Em ${mesNome(V.mes).replace(' de ', ' de ')}, entraram <b>${brl0(r.ent)}</b> e saíram <b>${brl0(r.sai)}</b>, ${r.saldo >= 0 ? 'uma sobra de' : 'um déficit de'} <b class="${r.saldo >= 0 ? 'in' : 'out'}">${brl0(Math.abs(r.saldo))}</b>${r.ent >= 100 && Math.abs(r.taxa) <= 999 ? ` (${r.taxa.toLocaleString('pt-BR', {maximumFractionDigits: 1})}% da renda)` : ''}${r.guardado > 0 ? `, e você guardou <b>${brl0(r.guardado)}</b> em investimentos` : r.guardado < 0 ? `, e você resgatou <b>${brl0(-r.guardado)}</b> dos investimentos` : ''}.</p>`
    : `<section class="card hero"><h3>Comece pelo extrato</h3><p class="mute" style="margin:6px 0 12px">Baixe o extrato da sua conta e a fatura do cartão no app do banco, em OFX ou CSV, e importe aqui. Em um minuto você vê o mês inteiro.</p><button class="btn full" data-ir="importar">Importar extrato ou fatura</button></section>`}
  ${blocoContasMes(vence)}
  <section class="tiles">
    ${tile('Renda do mês', brl0(r.ent), ant.ent ? sinal(r.ent - ant.ent) + ' no mês' : '', 'in')}
    ${tile('Despesas do mês', brl0(r.sai), r.extra ? 'Fora da rotina: ' + brl0(r.extra) : (ant.sai ? sinal(r.sai - ant.sai) + ' no mês' : ''), 'out')}
    ${tile('Sobra do mês', brl0(r.saldo), r.ent >= 100 && Math.abs(r.taxa) <= 999 ? r.taxa.toLocaleString('pt-BR', {maximumFractionDigits: 1}) + '% da renda' : '', r.saldo >= 0 ? 'in' : 'out')}
    ${tile('Cartões' + (S.metaCartoes ? ' (meta ' + curto(S.metaCartoes) + ')' : ''), brl0(r.cart), S.metaCartoes ? sinal(r.cart - S.metaCartoes) + ' da meta' : 'Defina uma meta', S.metaCartoes && r.cart > S.metaCartoes ? 'out' : '', 'metas')}
    ${tile('Patrimônio líquido', p ? brl0(p.liq) : 'Cadastrar', p && pa && pa.mes !== p.mes ? sinal(p.liq - pa.liq) + ' no mês' : p ? 'Posição de ' + mesC(p.mes) : 'Bens, investimentos e dívidas', '', 'patrimonio')}
    ${tile('Investimentos e reservas', p ? brl0(p.inv) : '-', p && pa && pa.mes !== p.mes ? sinal(p.inv - pa.inv) + ' no mês' : '', '', 'patrimonio')}
  </section>
  ${prox >= 0 ? `<section class="card"><div class="row sp"><h3>Missão de hoje</h3><span class="pill g">Dia ${prox + 1} de 21</span></div>
    <p style="margin:8px 0 10px">${esc(MISSOES[prox].t)}</p><button class="btn full" data-missao="${prox + 1}">Fazer a missão</button></section>` : ''}
  <section class="card"><h3>Renda, despesas e sobra</h3>${leg([['Renda', 'var(--in)'], ['Despesas', 'var(--out)'], ['Sobra', 'var(--gold2)']])}
    ${grafBarras(hist, [{k: 'ent', n: 'Renda', c: 'var(--in)'}, {k: 'sai', n: 'Despesas', c: 'var(--out)'}], {k: 'saldo', n: 'Sobra', c: 'var(--gold2)'})}</section>
  <section class="card"><h3>Para onde foi o dinheiro</h3>
    ${cats.length ? `<p class="small mute" style="margin-top:4px">Rotina: ${brl0(r.sai - r.extra)} · Fora da rotina: ${brl0(r.extra)}</p><div class="bars">${cats.map(([id, v]) => { const c = catOf(id), lim = S.limites[id], over = lim && v > lim;
      return `<div class="b"><div class="l"><span><i class="dot" style="background:${c.c}"></i>${c.n}</span><b>${brl(v)}</b></div>
      <div class="track ${over ? 'over' : ''}"><i style="width:${(v / max * 100).toFixed(1)}%;background:${c.c}"></i></div>
      ${lim ? `<div class="lim ${over ? 'over' : ''}">${over ? 'Passou do limite de ' : 'Limite de '}${brl(lim)}</div>` : ''}</div>`; }).join('')}</div>`
      : `<div class="empty">Nenhuma saída neste mês ainda.</div>`}
  </section>
  <section class="card"><div class="row sp"><h3>Cartões contra a meta</h3><button class="link" data-ir="metas">Meta</button></div>${leg([['Gasto nos cartões', 'var(--navy2)'], ['Acima da meta', 'var(--out)'], ['Meta', 'var(--gold2)', 1]])}
    ${grafMeta(hist, 'cart', S.metaCartoes)}</section>
  <section class="card"><div class="row sp"><h3>Evolução do patrimônio</h3><button class="link" data-ir="patrimonio">Atualizar</button></div>
    ${hist.some(m => m.liq != null) ? leg([['Patrimônio líquido', 'var(--navy2)'], ['Investimentos e reservas', 'var(--gold2)']]) + grafLinhas(hist, [{k: 'liq', n: 'Patrimônio líquido', c: 'var(--navy2)'}, {k: 'inv', n: 'Investimentos e reservas', c: 'var(--gold2)'}])
      : '<p class="small mute" style="margin-top:6px">Cadastre o que você tem e o que deve para acompanhar mês a mês.</p><button class="btn sec full" data-ir="patrimonio">Cadastrar patrimônio</button>'}</section>
  <section class="card"><div class="row sp"><h3>Raio-X</h3><button class="link" data-tab2="raiox">Ver tudo</button></div>
    <div class="grid2" style="margin-top:8px"><div><div class="k">Assinaturas e serviços</div><div class="v">${brl(rec.reduce((s, x) => s + x.mensal, 0))}</div><div class="small mute">${rec.length} por mês</div></div>
    <div><div class="k">Possíveis cobranças em dobro</div><div class="v ${dup.length ? 'out' : ''}">${dup.length}</div><div class="small mute">para conferir</div></div></div></section>
  ${painelCredito()}
  <section class="card"><div class="row sp"><h3>Plano de ação</h3><button class="link" data-ir="acoes">Abrir</button></div>
    ${S.acoes.length ? `<div class="grid2" style="margin-top:8px"><div><div class="k">Ações feitas</div><div class="v">${S.acoes.length - acoesP.length} de ${S.acoes.length}</div></div><div><div class="k">Economia que falta</div><div class="v in">${brl0(acoesP.reduce((s, a) => s + num(a.impacto), 0))}/mês</div></div></div>`
      : '<p class="small mute" style="margin-top:6px">Anote o que você vai mudar e quanto isso economiza por mês.</p>'}</section>
  ${S.sonhos.length ? `<section class="card"><div class="row sp"><h3>Sonhos</h3><button class="link" data-ir="sonhos">Ver</button></div>
    ${S.sonhos.slice(0, 3).map(s => `<div style="margin-top:12px"><div class="row sp small"><b>${esc(s.nome)}</b><span>${Math.round(s.guardado / s.alvo * 100)}%</span></div>
    <div class="prog" style="margin-top:6px"><i style="width:${Math.min(100, s.guardado / s.alvo * 100)}%"></i></div></div>`).join('')}</section>` : ''}
  <button class="btn sec full" data-ir="historico" style="margin-bottom:14px">Histórico mês a mês</button>`;
};
const svgI = n => n === 'up' ? '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M12 16V4m0 0l-5 5m5-5l5 5M5 20h14" stroke="currentColor" stroke-width="2.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '';
LIGAR.painel = el => {
  el.querySelector('#vlic')?.addEventListener('click', () => { S = novo(); mem = S; render(); });
  el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { V.mes = addMes(V.mes, Number(b.dataset.m)); render(); });
  el.querySelector('[data-novo2]')?.addEventListener('click', () => editarTx());
  ligarContas(el);
  el.querySelectorAll('[data-ed],[data-edc]').forEach(b => b.onclick = () => ir('fixos'));
  ligarComuns(el);
};
function ligarComuns(el) {
  el.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => ir(b.dataset.ir, V.tela));
  el.querySelectorAll('[data-tab2]').forEach(b => b.onclick = () => ir(b.dataset.tab2));
  el.querySelectorAll('[data-missao]').forEach(b => b.onclick = () => abrirMissao(Number(b.dataset.missao)));
}

/* ---------- Contas e receitas ---------- */
function statusConta(c) {
  if (c.pago) return `<span class="pill ok">${c.auto ? 'Paga (pelo extrato)' : 'Paga'}</span>`;
  return c.dias < 0 ? `<span class="pill r">Venceu há ${-c.dias} dia(s)</span>` : c.dias === 0 ? '<span class="pill g">Vence hoje</span>' : c.dias <= 3 ? `<span class="pill g">Vence em ${c.dias} dia(s)</span>` : `<span class="pill">Vence dia ${Number(c.venc.slice(8))}</span>`;
}
function linhaConta(c) {
  return `<li style="flex-wrap:wrap"><div class="d" ${c.tipo === 'fatura' ? `data-edc="${c.id.slice(7)}"` : `data-ed="${c.id}"`}><b>${esc(c.nome)}</b><span>${c.tipo === 'fatura' ? 'Fatura do cartão' : esc(formaNome(c.forma))}${c.variavel ? ' · valor varia' : ''}</span></div><div class="a">${c.valor ? brl(c.valor) : '-'}</div>
    <div class="row" style="width:100%;justify-content:space-between">${statusConta(c)}<button class="link" data-pgc="${c.id}">${c.pago ? 'Desmarcar' : 'Marcar como paga'}</button></div></li>`;
}
function blocoContasMes(vence) {
  const k = ym(hoje()), todas = contasDoMes(k);
  const tit = 'Contas de ' + mesNome(k).split(' ')[0];
  if (!todas.length) return `<section class="card"><div class="row sp"><h3>${tit}</h3><button class="link" data-ir="fixos">Cadastrar</button></div><p class="small mute" style="margin-top:6px">Cadastre suas contas fixas, receitas e cartões para ver o que vence e receber lembretes.</p></section>`;
  const venc = todas.filter(c => !c.pago && c.dias < 0), prox = todas.filter(c => !c.pago && c.dias >= 0 && c.dias <= 7), pagas = todas.filter(c => c.pago);
  const falta = todas.filter(c => !c.pago).reduce((s, c) => s + num(c.valor), 0);
  const l = venc.concat(prox);
  return `<section class="card"><div class="row sp"><h3>${tit}</h3><button class="link" data-ir="fixos">Ver todas</button></div>
    <p class="small" style="margin:4px 0 0">${pagas.length} de ${todas.length} pagas · falta pagar <b>${brl0(falta)}</b>${venc.length ? ` · <span class="out">${venc.length} vencida(s)</span>` : ''}</p>
    ${l.length ? `<ul class="list">${l.map(linhaConta).join('')}</ul>` : '<p class="mute small" style="margin-top:8px">Nada vencido nem vencendo nos próximos 7 dias.</p>'}</section>`;
}
function ligarContas(el, k) {
  el.querySelectorAll('[data-pgc]').forEach(b => b.onclick = e => { e.stopPropagation(); const on = marcarConta(b.dataset.pgc, k); salvar(); render(); toast(on ? 'Marcada como paga' : 'Desmarcada'); });
}

/* ---------- Receitas e despesas fixas ---------- */
TELAS.fixos = () => {
  const k = ym(hoje()), at = S.fixos.filter(f => fixoAtivo(f, k)), contas = contasDoMes(k);
  const rf = at.filter(f => f.tipo === 'receita'), tr = rf.reduce((s, f) => s + num(f.valor), 0), td = contas.reduce((s, c) => s + num(c.valor), 0);
  const falta = contas.filter(c => !c.pago).reduce((s, c) => s + num(c.valor), 0);
  const receb = rf.filter(f => (f.pagos || []).includes(k));
  const cards = cartoesL();
  return `<section class="card hero"><div class="k">${mesNome(k)}</div><div class="grid2" style="margin-top:6px"><div><div class="k">Receitas previstas</div><div class="v in">${brl0(tr)}</div><div class="small">${receb.length} de ${rf.length} recebidas</div></div><div><div class="k">Contas do mês</div><div class="v out">${brl0(td)}</div><div class="small">falta pagar ${brl0(falta)}</div></div></div>
    <p class="small mute" style="margin:8px 0 0">Quando o extrato importado mostra o pagamento ou o recebimento, o app marca sozinho. Você também pode marcar à mão.</p></section>
  <div class="acts"><button class="btn" data-novo="despesa">+ Conta a pagar</button><button class="btn sec" data-novo="receita">+ Receita</button></div>
  <section class="card"><h3>Contas a pagar</h3>${contas.length ? `<ul class="list">${contas.map(linhaConta).join('')}</ul>` : '<p class="small mute" style="margin-top:6px">Nenhuma conta cadastrada. Ex.: energia, aluguel, internet, financiamento, seguro.</p>'}</section>
  ${S.fixos.some(f => f.tipo === 'despesa' && f.forma === 'cartao') ? `<section class="card"><h3>Pagas no cartão</h3><p class="small mute" style="margin-top:4px">Já entram na fatura do cartão, por isso não contam duas vezes.</p><ul class="list">${S.fixos.filter(f => f.tipo === 'despesa' && f.forma === 'cartao').map(f => { const c = S.contas.find(x => x.id === f.cartao); return `<li data-ed="${f.id}"><div class="d"><b>${esc(f.nome)}</b><span>${c ? esc(c.nome) : 'Cartão'} · dia ${f.dia || '-'}</span></div><div class="a">${brl(f.valor)}</div></li>`; }).join('')}</ul></section>` : ''}
  <section class="card"><h3>Receitas</h3>${S.fixos.some(f => f.tipo === 'receita') ? `<ul class="list">${S.fixos.filter(f => f.tipo === 'receita').sort((a, b) => (a.dia || 0) - (b.dia || 0)).map(c => { const ativo = fixoAtivo(c, k), pago = (c.pagos || []).includes(k);
      return `<li style="flex-wrap:wrap;${ativo ? '' : 'opacity:.55'}"><div class="d" data-ed="${c.id}"><b>${esc(c.nome)}</b><span>${c.variavel ? 'Variável' : 'Fixa'} · dia ${c.dia || '-'}${c.fim ? ' · até ' + mesC(c.fim) : ''}</span></div><div class="a in">${c.valor ? brl(c.valor) : '-'}</div>
      ${ativo ? `<div class="row" style="width:100%;justify-content:space-between">${pago ? `<span class="pill ok">${(c.pagosAuto || []).includes(k) ? 'Recebida (pelo extrato)' : 'Recebida'}</span>` : '<span class="pill">A receber</span>'}<button class="link" data-pg="${c.id}">${pago ? 'Desmarcar' : 'Marcar como recebida'}</button></div>` : ''}</li>`; }).join('')}</ul>` : '<p class="small mute" style="margin-top:6px">Cadastre o salário e outras receitas, fixas ou variáveis.</p>'}</section>
  <section class="card"><div class="row sp"><h3>Cartões de crédito</h3><button class="link" id="addc">+ Cartão</button></div>${cards.length ? `<ul class="list">${cards.map(c => `<li data-edc="${c.id}"><div class="d"><b>${esc(c.nome)}</b><span>${c.vence ? 'Fecha dia ' + (c.fecha || '-') + ' · vence dia ' + c.vence : 'Toque para informar fechamento e vencimento'}</span></div><div class="a">${brl(faturaCartao(c, k))}</div></li>`).join('')}</ul>` : '<p class="small mute" style="margin-top:6px">Cadastre seus cartões com o dia de fechamento e de vencimento da fatura.</p>'}</section>
  <section class="card"><h3>Lembretes no celular</h3><p class="small mute" style="margin-top:4px">Um aviso às 9h da véspera de cada vencimento, todo mês.</p>
    <p class="small" style="margin:10px 0 4px"><b>iPhone ou celular Samsung:</b> adiciona todos de uma vez. No iPhone, toque em "Adicionar tudo" depois de abrir o arquivo.</p>
    <button class="btn sec full" id="ics">Adicionar todos ao calendário</button>
    ${lembretesLista().length ? `<p class="small" style="margin:14px 0 0"><b>Google Agenda (Android e computador):</b> toque em cada conta e depois em Salvar no Google Agenda.</p>
    <ul class="list">${lembretesLista().map(l => `<li><div class="d"><b>${esc(l.nome[0].toUpperCase() + l.nome.slice(1))}</b><span>vence dia ${l.dia}</span></div><a class="link" href="${esc(linkGoogleAgenda(l.nome, l.dia, l.nota))}" target="_blank" rel="noopener">Google Agenda</a></li>`).join('')}</ul>` : ''}</section>`;
};
function editarCartao(c) {
  const nv = !c; c = c || {id: uid(), nome: '', tipo: 'cartao'};
  sheet(`<h3>${nv ? 'Novo cartão' : 'Editar cartão'}</h3>
    <label class="f" for="nm">Nome</label><input class="i" id="nm" value="${esc(c.nome)}" placeholder="Ex.: Santander Unlimited, Nubank">
    <div class="grid2"><div><label class="f" for="fe">Dia de fechamento</label><input class="i" id="fe" type="number" min="1" max="31" value="${c.fecha || ''}"></div><div><label class="f" for="ve">Dia de vencimento</label><input class="i" id="ve" type="number" min="1" max="31" value="${c.vence || ''}"></div></div>
    <div class="actions"><button class="btn" id="sv">Salvar</button></div>`, x => {
    x.querySelector('#sv').onclick = () => { c.nome = x.querySelector('#nm').value.trim() || 'Cartão'; c.tipo = 'cartao';
      const fe = Number(x.querySelector('#fe').value), ve = Number(x.querySelector('#ve').value);
      c.fecha = fe >= 1 && fe <= 31 ? fe : ''; c.vence = ve >= 1 && ve <= 31 ? ve : '';
      if (nv) S.contas.push(c); salvar(); fechar(); render(); };
  });
}
LIGAR.fixos = el => {
  const k = ym(hoje());
  const ed = (c, tipo0) => {
    const nv = !c; c = c || {id: uid(), nome: '', tipo: tipo0 || 'despesa', valor: 0, dia: 10, cat: tipo0 === 'receita' ? 'receitas' : 'moradia', forma: 'boleto', inicio: '', fim: '', ativo: true, pagos: []}; let tp = c.tipo;
    const cs = cartoesL();
    sheet(`<h3>${nv ? (tp === 'receita' ? 'Nova receita' : 'Nova conta a pagar') : 'Editar'}</h3><div class="seg"><button data-t="despesa" class="${tp === 'despesa' ? 'on' : ''}">Conta a pagar</button><button data-t="receita" class="${tp === 'receita' ? 'on' : ''}">Receita</button></div>
      <label class="f" for="nm">Nome</label><input class="i" id="nm" value="${esc(c.nome)}" placeholder="Ex.: Energia, Aluguel, Salário, Seguro do carro">
      <label class="f" for="vl" id="lvl">Valor por mês</label><input class="i" id="vl" inputmode="decimal" value="${c.valor ? c.valor.toFixed(2).replace('.', ',') : ''}">
      <label class="row small" style="gap:8px;margin-top:8px"><input type="checkbox" id="var" ${c.variavel ? 'checked' : ''} style="width:22px;height:22px"> <span id="tvar">O valor muda todo mês (informe uma média)</span></label>
      <label class="f" for="di" id="ldi">Dia do vencimento</label><input class="i" id="di" type="number" min="1" max="31" value="${c.dia || ''}">
      <div id="bxf"><label class="f" for="fp">Como você paga</label><select class="i" id="fp">${FORMAS.map(f => `<option value="${f[0]}" ${f[0] === (c.forma || 'boleto') ? 'selected' : ''}>${f[1]}</option>`).join('')}</select>
      <div id="bxc"><label class="f" for="cc">Qual cartão</label><select class="i" id="cc">${cs.map(x => `<option value="${x.id}" ${x.id === c.cartao ? 'selected' : ''}>${esc(x.nome)}</option>`).join('')}<option value="__novo">+ Cadastrar cartão</option></select></div>
      <label class="row small" style="gap:8px;margin-top:10px"><input type="checkbox" id="lem" ${c.lembrar !== false ? 'checked' : ''} style="width:22px;height:22px"> Lembrar na véspera</label></div>
      <label class="f" for="ct">Categoria</label><select class="i" id="ct">${CATS.map(x => `<option value="${x.id}" ${x.id === c.cat ? 'selected' : ''}>${x.n}</option>`).join('')}</select>
      <div class="grid2"><div><label class="f" for="ini">Início (vazio = sempre)</label><input class="i" id="ini" type="month" value="${c.inicio || ''}"></div><div><label class="f" for="fim">Fim (vazio = sem fim)</label><input class="i" id="fim" type="month" value="${c.fim || ''}"></div></div>
      <label class="row small" style="gap:8px;margin-top:12px"><input type="checkbox" id="atv" ${c.ativo !== false ? 'checked' : ''} style="width:22px;height:22px"> Ativo</label>
      <div class="actions"><button class="btn" id="sv">Salvar</button>${nv ? '' : '<button class="btn danger" id="del">Excluir</button>'}</div>`, x => {
      const aj = () => { const rec = tp === 'receita'; x.querySelector('#bxf').style.display = rec ? 'none' : ''; x.querySelector('#bxc').style.display = !rec && x.querySelector('#fp').value === 'cartao' ? '' : 'none';
        x.querySelector('#ldi').textContent = rec ? 'Dia do recebimento' : 'Dia do vencimento'; x.querySelector('#tvar').textContent = rec ? 'Receita variável (valor muda ou não é todo mês)' : 'O valor muda todo mês (informe uma média)'; };
      x.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tp = b.dataset.t; x.querySelectorAll('[data-t]').forEach(y => y.classList.toggle('on', y === b)); if (tp === 'receita') x.querySelector('#ct').value = 'receitas'; aj(); });
      x.querySelector('#fp').onchange = aj; aj();
      x.querySelector('#sv').onclick = () => { const v = valorBR(x.querySelector('#vl').value);
        let cartao = x.querySelector('#cc').value, forma = tp === 'receita' ? '' : x.querySelector('#fp').value;
        if (forma === 'cartao' && (cartao === '__novo' || !cartao)) { const nc = {id: uid(), nome: 'Cartão', tipo: 'cartao'}; S.contas.push(nc); cartao = nc.id; }
        Object.assign(c, {tipo: tp, nome: x.querySelector('#nm').value.trim() || (tp === 'receita' ? 'Receita' : 'Conta'), valor: v > 0 ? v : 0, variavel: x.querySelector('#var').checked, dia: Math.min(31, Math.max(1, Number(x.querySelector('#di').value) || 1)), cat: x.querySelector('#ct').value,
          forma, cartao: forma === 'cartao' ? cartao : '', lembrar: x.querySelector('#lem').checked, inicio: x.querySelector('#ini').value, fim: x.querySelector('#fim').value, ativo: x.querySelector('#atv').checked});
        if (nv) S.fixos.push(c); baixaAutomatica(k); salvar(); fechar(); render(); };
      const d = x.querySelector('#del'); if (d) d.onclick = () => { if (d.dataset.c) { S.fixos = S.fixos.filter(y => y.id !== c.id); salvar(); fechar(); render(); } else { d.dataset.c = 1; d.textContent = 'Toque de novo para excluir'; } };
    });
  };
  el.querySelectorAll('[data-novo]').forEach(b => b.onclick = () => ed(null, b.dataset.novo));
  el.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => ed(S.fixos.find(c => c.id === b.dataset.ed)));
  el.querySelectorAll('[data-edc]').forEach(b => b.onclick = () => editarCartao(S.contas.find(c => c.id === b.dataset.edc)));
  el.querySelector('#addc').onclick = () => editarCartao();
  el.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => { const c = S.fixos.find(y => y.id === b.dataset.pg); c.pagosAuto = (c.pagosAuto || []).filter(m => m !== k); const on = marcarFixo(c, k); salvar(); render(); toast(on ? 'Marcada como recebida' : 'Desmarcada'); });
  ligarContas(el, k);
  el.querySelector('#ics').onclick = () => {
    const r = calendarioICS(); if (!r.n) { toast('Cadastre contas ou cartões com vencimento primeiro'); return; }
    try { const url = URL.createObjectURL(new Blob([r.txt], {type: 'text/calendar'})); const a = document.createElement('a'); a.href = url; a.download = 'lembretes-monetariamente.ics'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 60000); toast(`${r.n} lembrete(s) prontos para o calendário`); }
    catch (e) { toast('Não consegui gerar o arquivo neste aparelho'); }
  };
};

/* ---------- Metas e limites ---------- */
TELAS.metas = () => {
  const r = resumoMes(ym(hoje()));
  return `<section class="card"><h3>Meta dos cartões</h3><p class="small mute" style="margin-top:4px">Quanto você aceita gastar por mês somando todos os cartões. Este mês: ${brl(r.cart)}.</p>
    <input class="i" id="mc" inputmode="decimal" placeholder="Sem meta" value="${S.metaCartoes ? S.metaCartoes.toFixed(2).replace('.', ',') : ''}" style="margin-top:8px"></section>
  <section class="card"><h3>Limites por categoria</h3><p class="small mute" style="margin-top:4px">Deixe em branco para não ter limite.</p>
    ${CATS.filter(c => !['receitas', 'transferencias'].includes(c.id)).map(c => `<label class="f" for="l_${c.id}"><span class="dot" style="background:${c.c}"></span> ${c.n} <span style="font-weight:500">· este mês ${brl(r.porCat[c.id] || 0)}</span></label>
    <input class="i" id="l_${c.id}" data-l="${c.id}" inputmode="decimal" placeholder="Sem limite" value="${S.limites[c.id] ? S.limites[c.id].toFixed(2).replace('.', ',') : ''}">`).join('')}</section>
  <button class="btn full" id="sv" style="margin-bottom:14px">Salvar metas e limites</button>`;
};
LIGAR.metas = el => el.querySelector('#sv').onclick = () => {
  S.metaCartoes = valorBR(el.querySelector('#mc').value) || 0;
  S.limites = {}; el.querySelectorAll('[data-l]').forEach(i => { const v = valorBR(i.value); if (v > 0) S.limites[i.dataset.l] = v; });
  salvar(); toast('Metas salvas'); ir(V.volta || 'mais');
};

/* ---------- Patrimônio ---------- */
let mesPat = null;
TELAS.patrimonio = () => {
  mesPat = mesPat || ym(hoje());
  const proprio = S.patrimonio.saldos[mesPat], base = proprio ? {mes: mesPat, v: proprio} : saldosAte(addMes(mesPat, -1));
  const p = patrimonioMes(mesPat);
  const hist = mesesHist(12).map(m => { const q = patrimonioMes(m); return {mes: m, liq: q ? q.liq : null, inv: q ? q.inv : null}; });
  return `<div class="month"><button data-pm="-1" aria-label="Mês anterior">‹</button><b>${mesNome(mesPat)}</b><button data-pm="1" aria-label="Próximo mês">›</button></div>
  <section class="card hero"><div class="k">Patrimônio líquido</div><div class="big">${p ? brl0(p.liq) : 'R$ 0'}</div>
    <div class="grid3" style="margin-top:10px"><div><div class="k">Investimentos</div><div class="v small">${brl0(p ? p.inv : 0)}</div></div><div><div class="k">Bens</div><div class="v small">${brl0(p ? p.bens : 0)}</div></div><div><div class="k">Dívidas</div><div class="v small">${brl0(p ? p.div : 0)}</div></div></div></section>
  <p class="small mute">${proprio ? 'Você está corrigindo os saldos deste mês.' : base ? `Mês novo: os valores vieram de ${mesNome(base.mes)}. Corrija o que mudou e salve.` : 'Cadastre seus itens e preencha o saldo no fim do mês.'}</p>
  ${CLASSES.map(([cl, n]) => { const its = S.patrimonio.itens.filter(i => i.classe === cl);
    const mod = cl === 'investimento' ? S.investimentos.filter(x => !ehBem(x)).map(x => [x.nome, saldoInv(x, mesPat)]) : cl === 'bem' ? S.investimentos.filter(ehBem).map(x => [x.nome, saldoInv(x, mesPat)]) : S.investimentos.filter(x => ehBem(x) && aPagarInv(x, mesPat)).map(x => [x.nome + ' (falta pagar)', aPagarInv(x, mesPat)]);
    const modHtml = mod.length ? `<ul class="list">${mod.map(([nm, v]) => `<li data-ir="investimentos"><div class="d"><b>${esc(nm)}</b><span>Em Investimentos</span></div><div class="a ${cl === 'divida' ? 'out' : ''}">${brl0(v)}</div></li>`).join('')}</ul>` : '';
    if (cl === 'divida' && !its.length) return `<section class="card"><div class="row sp"><h3>Dívidas</h3><button class="link" data-ir="dividas">Gerenciar</button></div>${modHtml}
      ${S.dividas.length ? `<ul class="list">${S.dividas.map(d => `<li data-ir="dividas"><div class="d"><b>${esc(d.nome)}</b><span>${esc(d.tipo)}</span></div><div class="a out">${brl0(saldoDivida(d, mesPat))}</div></li>`).join('')}</ul>` : '<p class="small mute" style="margin-top:6px">As dívidas cadastradas em Dívidas e empréstimos entram aqui sozinhas.</p>'}</section>`;
    return `<section class="card"><div class="row sp"><h3>${n}</h3><button class="link" data-add="${cl}">Adicionar</button></div>
    ${modHtml}${its.length ? its.map(i => `<label class="f" for="p_${i.id}">${esc(i.nome)} <button class="link small" data-ren="${i.id}" style="padding:0 0 0 6px">editar</button></label><input class="i" id="p_${i.id}" data-p="${i.id}" inputmode="decimal" value="${base && base.v[i.id] != null ? num(base.v[i.id]).toFixed(2).replace('.', ',') : ''}" placeholder="0,00">`).join('')
      : mod.length ? '' : `<p class="small mute" style="margin-top:6px">${cl === 'investimento' ? 'Ex.: reserva de emergência, poupança, investimentos, previdência.' : cl === 'bem' ? 'Ex.: imóvel, carro, terreno, participação em empresa.' : 'Ex.: financiamento do imóvel, do carro, empréstimos.'}</p>`}</section>`; }).join('')}
  ${S.patrimonio.itens.length ? '<button class="btn full" id="svp" style="margin-bottom:14px">Salvar saldos do mês</button>' : ''}
  ${hist.some(m => m.liq != null) ? `<section class="card"><h3>Evolução</h3>${leg([['Patrimônio líquido', 'var(--navy2)'], ['Investimentos e reservas', 'var(--gold2)']])}${grafLinhas(hist, [{k: 'liq', n: 'Patrimônio líquido', c: 'var(--navy2)'}, {k: 'inv', n: 'Investimentos e reservas', c: 'var(--gold2)'}])}</section>` : ''}`;
};
LIGAR.patrimonio = el => {
  el.querySelectorAll('[data-pm]').forEach(b => b.onclick = () => { mesPat = addMes(mesPat, Number(b.dataset.pm)); render(); });
  el.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => ir(b.dataset.ir, 'patrimonio'));
  const ed = (it, cl) => {
    const nv = !it; it = it || {id: uid(), nome: '', classe: cl};
    sheet(`<h3>${nv ? 'Novo item' : 'Editar item'}</h3><label class="f" for="nm">Nome</label><input class="i" id="nm" value="${esc(it.nome)}">
      <label class="f" for="cl">Tipo</label><select class="i" id="cl">${CLASSES.filter(c => c[0] !== 'divida' || it.classe === 'divida').map(([c, n]) => `<option value="${c}" ${c === it.classe ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <div class="actions"><button class="btn" id="sv">Salvar</button>${nv ? '' : '<button class="btn danger" id="del">Excluir</button>'}</div>`, x => {
      x.querySelector('#sv').onclick = () => { it.nome = x.querySelector('#nm').value.trim() || 'Item'; it.classe = x.querySelector('#cl').value; if (nv) S.patrimonio.itens.push(it); salvar(); fechar(); render(); };
      const d = x.querySelector('#del'); if (d) d.onclick = () => { if (d.dataset.c) { S.patrimonio.itens = S.patrimonio.itens.filter(y => y.id !== it.id); salvar(); fechar(); render(); } else { d.dataset.c = 1; d.textContent = 'Toque de novo para excluir'; } };
    });
  };
  el.querySelectorAll('[data-add]').forEach(b => b.onclick = () => ed(null, b.dataset.add));
  el.querySelectorAll('[data-ren]').forEach(b => b.onclick = e => { e.preventDefault(); ed(S.patrimonio.itens.find(i => i.id === b.dataset.ren)); });
  el.querySelector('#svp')?.addEventListener('click', () => {
    const v = {}; el.querySelectorAll('[data-p]').forEach(i => { v[i.dataset.p] = valorBR(i.value) || 0; });
    S.patrimonio.saldos[mesPat] = v; salvar(); render(); toast('Saldos de ' + mesNome(mesPat) + ' salvos');
  });
};

/* ---------- Plano de ação ---------- */
const STATUS = ['Pendente', 'Em andamento', 'Feito'];
TELAS.acoes = () => {
  const ord = {Pendente: 0, 'Em andamento': 1, Feito: 2}, l = S.acoes.slice().sort((a, b) => ord[a.status] - ord[b.status]);
  const pend = S.acoes.filter(a => a.status !== 'Feito'), feitas = S.acoes.filter(a => a.status === 'Feito');
  return `<section class="card hero"><div class="grid2"><div><div class="k">Ações feitas</div><div class="big">${feitas.length} de ${S.acoes.length}</div></div>
    <div><div class="k">Economia que falta</div><div class="v gold">${brl0(pend.reduce((s, a) => s + num(a.impacto), 0))}/mês</div><div class="k" style="margin-top:4px">Já conquistada</div><div class="v">${brl0(feitas.reduce((s, a) => s + num(a.impacto), 0))}/mês</div></div></div></section>
  <section class="card">${l.length ? `<ul class="list">${l.map(a => `<li style="flex-wrap:wrap;${a.status === 'Feito' ? 'opacity:.6' : ''}"><div class="d" data-ed="${a.id}"><b style="white-space:normal">${esc(a.titulo)}</b><span>${esc(a.area || '')}${a.prazo ? ' · até ' + pd(a.prazo).toLocaleDateString('pt-BR') : ''}${a.detalhe ? ' · ' + esc(a.detalhe) : ''}</span></div>${num(a.impacto) ? `<div class="a in">${brl0(a.impacto)}/mês</div>` : ''}
    <div class="chips" style="width:100%">${STATUS.map(s => `<button data-st="${a.id}" data-v="${s}" class="${a.status === s ? 'on' : ''}">${s}</button>`).join('')}</div></li>`).join('')}</ul>`
    : '<div class="empty">Anote aqui o que você vai mudar: cancelar uma assinatura, renegociar uma tarifa, trocar um plano. O app soma quanto isso economiza por mês.</div>'}</section>
  <button class="btn dark full" id="add" style="margin-bottom:14px">Adicionar ação</button>`;
};
function editarAcao(a, preset) {
  const nv = !a; a = a || Object.assign({id: uid(), titulo: '', detalhe: '', area: '', impacto: 0, prazo: '', status: 'Pendente'}, preset || {});
  sheet(`<h3>${nv ? 'Nova ação' : 'Editar ação'}</h3><label class="f" for="tt">O que fazer</label><input class="i" id="tt" value="${esc(a.titulo)}" placeholder="Ex.: Cancelar assinatura que não uso">
    <label class="f" for="dt">Detalhe</label><input class="i" id="dt" value="${esc(a.detalhe)}">
    <label class="f" for="ar">Área</label><input class="i" id="ar" value="${esc(a.area)}" placeholder="Ex.: Assinaturas, Cartões, Casa">
    <label class="f" for="im">Economia por mês</label><input class="i" id="im" inputmode="decimal" value="${a.impacto ? num(a.impacto).toFixed(2).replace('.', ',') : ''}" placeholder="0,00">
    <label class="f" for="pz">Prazo</label><input class="i" id="pz" type="date" value="${a.prazo || ''}">
    <div class="actions"><button class="btn" id="sv">Salvar</button>${nv ? '' : '<button class="btn danger" id="del">Excluir</button>'}</div>`, x => {
    x.querySelector('#sv').onclick = () => { Object.assign(a, {titulo: x.querySelector('#tt').value.trim() || 'Ação', detalhe: x.querySelector('#dt').value.trim(), area: x.querySelector('#ar').value.trim(), impacto: valorBR(x.querySelector('#im').value) || 0, prazo: x.querySelector('#pz').value});
      if (nv) S.acoes.push(a); salvar(); fechar(); render(); toast('Ação salva'); };
    const d = x.querySelector('#del'); if (d) d.onclick = () => { if (d.dataset.c) { S.acoes = S.acoes.filter(y => y.id !== a.id); salvar(); fechar(); render(); } else { d.dataset.c = 1; d.textContent = 'Toque de novo para excluir'; } };
  });
}
LIGAR.acoes = el => {
  el.querySelector('#add').onclick = () => editarAcao();
  el.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => editarAcao(S.acoes.find(a => a.id === b.dataset.ed)));
  el.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { const a = S.acoes.find(y => y.id === b.dataset.st); a.status = b.dataset.v; salvar(); render(); });
};

/* ---------- Histórico ---------- */
TELAS.historico = () => {
  const ms = mesesHist(12).reverse().filter(m => resumoMes(m).n || patrimonioMes(m));
  return ms.length ? ms.map(m => { const r = resumoMes(m), p = patrimonioMes(m);
    return `<section class="card"><div class="row sp"><h3 style="text-transform:capitalize">${mesNome(m)}</h3><button class="link" data-vm="${m}">Abrir</button></div>
      <div class="grid3" style="margin-top:8px"><div><div class="k">Renda</div><div class="v small in">${brl0(r.ent)}</div></div><div><div class="k">Despesas</div><div class="v small out">${brl0(r.sai)}</div></div><div><div class="k">Sobra</div><div class="v small ${r.saldo >= 0 ? 'in' : 'out'}">${brl0(r.saldo)}</div></div>
      <div><div class="k">Cartões</div><div class="v small">${brl0(r.cart)}</div></div><div><div class="k">% da renda</div><div class="v small">${r.ent >= 100 && Math.abs(r.taxa) <= 999 ? r.taxa.toLocaleString('pt-BR', {maximumFractionDigits: 1}) + '%' : '-'}</div></div><div><div class="k">Patrimônio</div><div class="v small">${p ? brl0(p.liq) : '-'}</div></div></div></section>`; }).join('')
    : '<div class="empty">Ainda não há meses com movimentos.</div>';
};
LIGAR.historico = el => el.querySelectorAll('[data-vm]').forEach(b => b.onclick = () => { V.mes = b.dataset.vm; ir('painel'); });

/* ---------- Mais ---------- */
TELAS.mais = () => {
  const itens = [
    ['importar', 'Importar extrato ou fatura', 'Arquivo OFX ou CSV do seu banco'],
    ['patrimonio', 'Patrimônio', 'Bens, investimentos e dívidas'],
    ['fixos', 'Contas e receitas', `${S.fixos.length} cadastrada(s) · cartões e lembretes`],
    ['investimentos', 'Investimentos', `${S.investimentos.length} cadastrado(s)`],
    ['dividas', 'Dívidas e empréstimos', `${S.dividas.filter(d => num(d.saldo) > 0).length} ativa(s)`],
    ['score', 'Score de crédito', S.score.length ? 'Último: ' + S.score.slice().sort((a, b) => a.data < b.data ? -1 : 1).pop().valor : 'Anote e acompanhe'],
    ['milhas', 'Milhas e pontos', `${S.milhas.programas.length} programa(s)`],
    ['acoes', 'Plano de ação', `${S.acoes.filter(a => a.status === 'Feito').length} de ${S.acoes.length} feitas`],
    ['metas', 'Metas e limites', 'Meta dos cartões e limites por categoria'],
    ['sonhos', 'Sonhos e reservas', `${S.sonhos.length} sonho(s)`],
    ['historico', 'Histórico mês a mês', ''],
    ['contasbanco', 'Contas e cartões', `${S.contas.length} cadastrada(s)`],
    ['regras', 'Categorias aprendidas', `${S.regras.length} regra(s)`],
    ['backup', 'Cópia de segurança', 'Exportar ou restaurar seus dados'],
    ['instalar', 'Instalar na tela inicial', 'iPhone, Android e computador'],
    ['manual', 'Manual de uso', '7 passos'],
    ['faq', 'Perguntas frequentes', ''],
    ['guia', 'Guia de cobrança indevida', 'Como contestar e pedir a devolução'],
    ['ajustes', 'Ajustes', 'Nome, dados de exemplo, apagar dados']
  ];
  return `<div class="card" style="padding:4px 14px"><ul class="list menu">${itens.map(([id, n, d]) => `<li data-ir="${id}"><div class="d"><b>${n}</b>${d ? `<span>${d}</span>` : ''}</div><span class="mute">›</span></li>`).join('')}</ul></div>
  <p class="note" style="text-align:center">${esc(NOME.app)} ${esc(NOME.assinatura)} · versão 1.3 de teste<br>Seus dados ficam só neste aparelho.</p>`;
};
LIGAR.mais = ligarComuns;

/* ---------- Investimentos ---------- */
const TIPOS_INV = [
  ['rendafixa', 'Renda fixa (CDB, LCI, LCA, Tesouro)', 'investimento'],
  ['poupanca', 'Poupança e conta remunerada', 'investimento'],
  ['fundos', 'Fundos de investimento', 'investimento'],
  ['acoes', 'Ações e fundos imobiliários', 'investimento'],
  ['previdencia', 'Previdência (PGBL, VGBL)', 'investimento'],
  ['consorcio', 'Consórcio', 'investimento'],
  ['capitalizacao', 'Título de capitalização', 'investimento'],
  ['imovel', 'Imóvel em pagamento (construtora ou financiado)', 'bem'],
  ['bem', 'Outro bem em pagamento', 'bem'],
  ['cripto', 'Criptomoedas', 'investimento'],
  ['outro', 'Outro investimento', 'investimento']
];
const tipoInv = id => TIPOS_INV.find(t => t[0] === id) || TIPOS_INV[TIPOS_INV.length - 1];
const LIQUIDEZ = ['Diária', 'No vencimento', 'Ao fim do plano', 'Ao ser contemplado', 'Na venda', 'Outra'];
function saldoInv(x, k) {
  const ks = Object.keys(x.hist || {}).filter(m => m <= k).sort();
  if (ks.length) return num(x.hist[ks[ks.length - 1]]);
  return x.criado && k < x.criado ? 0 : num(x.saldo);
}
function aPagarInv(x, k) {
  const ks = Object.keys(x.histPagar || {}).filter(m => m <= k).sort();
  if (ks.length) return num(x.histPagar[ks[ks.length - 1]]);
  return x.criado && k < x.criado ? 0 : num(x.aPagar);
}
const ehBem = x => tipoInv(x.tipo)[2] === 'bem';
const custoInv = x => ehBem(x) ? num(x.aplicado) + num(x.aPagar) : num(x.aplicado);
const ganhoInv = x => num(x.saldo) - custoInv(x);
function invMes(k) {
  const l = S.investimentos.filter(x => !x.criado || x.criado <= k);
  return {
    fin: l.filter(x => !ehBem(x)).reduce((s, x) => s + saldoInv(x, k), 0),
    bens: l.filter(ehBem).reduce((s, x) => s + saldoInv(x, k), 0),
    divida: l.filter(ehBem).reduce((s, x) => s + aPagarInv(x, k), 0)
  };
}
TELAS.investimentos = () => {
  const k = ym(hoje()), l = S.investimentos;
  const saldo = l.reduce((s, x) => s + num(x.saldo), 0), aplic = l.reduce((s, x) => s + num(x.aplicado), 0), ganho = l.reduce((s, x) => s + ganhoInv(x), 0), base = l.reduce((s, x) => s + custoInv(x), 0);
  const aporte = l.reduce((s, x) => s + num(x.aporte), 0), renda = rendaMedia();
  const comp = l.filter(x => !ehBem(x)).reduce((s, x) => s + num(x.aPagar), 0), devido = l.filter(ehBem).reduce((s, x) => s + num(x.aPagar), 0);
  const porTipo = {}; for (const x of l) porTipo[x.tipo] = (porTipo[x.tipo] || 0) + num(x.saldo);
  const tipos = Object.entries(porTipo).sort((a, b) => b[1] - a[1]), max = Math.max(1, ...tipos.map(t => t[1]));
  const venc = l.filter(x => x.vencimento && diffDays(hoje(), x.vencimento) >= 0 && diffDays(hoje(), x.vencimento) <= 90).sort((a, b) => a.vencimento < b.vencimento ? -1 : 1);
  const cores = ['#163a6e', '#d9a91a', '#2f8f83', '#5a6fd1', '#a347b8', '#d97a2b', '#7a2e4a', '#2aa36b', '#3c8fd9', '#8a94a6', '#b3372b'];
  return `<section class="card hero"><div class="k">Total em investimentos e bens</div><div class="big">${brl0(saldo)}</div>
    <div class="grid2" style="margin-top:10px"><div><div class="k">Você aplicou ou pagou</div><div class="v">${brl0(aplic)}</div></div>
    <div><div class="k">Ganho ou valorização</div><div class="v ${ganho >= 0 ? 'in' : 'out'}">${sinal(ganho)}${base ? ' (' + (ganho / base * 100).toLocaleString('pt-BR', {maximumFractionDigits: 1}) + '%)' : ''}</div></div>
    <div><div class="k">Aportes e parcelas por mês</div><div class="v">${brl0(aporte)}</div></div>
    <div><div class="k">Da sua renda</div><div class="v">${renda ? (aporte / renda * 100).toLocaleString('pt-BR', {maximumFractionDigits: 1}) + '%' : '-'}</div></div></div></section>
  <div class="acts"><button class="btn" id="imp">Importar posição (B3 ou corretora)</button><button class="btn sec" id="att">Atualizar à mão</button></div>
  <div class="acts" style="margin-top:-4px"><button class="btn sec" id="add">+ Adicionar</button><button class="btn sec" id="cmo">Como baixar o arquivo</button></div>
  <input type="file" id="fpos" accept=".xlsx,.xls,.csv,.pdf" hidden>
  ${tipos.length ? `<section class="card"><h3>Onde está o seu dinheiro</h3><div class="bars">${tipos.map(([t, v], i) => `<div class="b"><div class="l"><span><i class="dot" style="background:${cores[i % cores.length]}"></i>${tipoInv(t)[1]}</span><b>${brl0(v)}</b></div>
    <div class="track"><i style="width:${(v / max * 100).toFixed(1)}%;background:${cores[i % cores.length]}"></i></div></div>`).join('')}</div></section>` : ''}
  ${comp || devido ? `<section class="card"><h3>O que ainda falta pagar</h3><div class="grid2" style="margin-top:8px">
    ${devido ? `<div><div class="k">Imóveis e bens em pagamento</div><div class="v out">${brl0(devido)}</div><div class="small mute">Entra como dívida no patrimônio</div></div>` : ''}
    ${comp ? `<div><div class="k">Consórcios e títulos</div><div class="v">${brl0(comp)}</div><div class="small mute">Compromisso das próximas parcelas</div></div>` : ''}</div></section>` : ''}
  ${venc.length ? `<section class="card"><h3>Vencem nos próximos 90 dias</h3><ul class="list">${venc.map(x => `<li data-ed="${x.id}"><div class="d"><b>${esc(x.nome)}</b><span>${pd(x.vencimento).toLocaleDateString('pt-BR')}</span></div><div class="a">${brl0(x.saldo)}</div></li>`).join('')}</ul>
    <p class="small mute" style="margin-top:6px">Decida com antecedência o que fazer com o dinheiro que vai voltar.</p></section>` : ''}
  ${l.length ? l.map(x => { const g = ganhoInv(x), n = num(x.restantes);
    return `<section class="card"><div class="row sp"><h3>${esc(x.nome)}</h3><button class="link" data-ed="${x.id}">Editar</button></div>
    <p class="small mute" style="margin:2px 0 8px">${tipoInv(x.tipo)[1]}${x.instituicao ? ' · ' + esc(x.instituicao) : ''}${x.rentab ? ' · ' + esc(x.rentab) : ''}</p>
    <div class="grid3"><div><div class="k">${ehBem(x) ? 'Valor do bem' : 'Saldo'}</div><div class="v small">${brl0(x.saldo)}</div></div><div><div class="k">${ehBem(x) ? 'Já pago' : 'Aplicado'}</div><div class="v small">${brl0(x.aplicado)}</div></div>
    <div><div class="k">${ehBem(x) ? 'Valorização' : 'Ganho'}</div><div class="v small ${g >= 0 ? 'in' : 'out'}">${sinal(g)}</div></div></div>
    ${ehBem(x) ? `<p class="note" style="margin:8px 0 0">Valorização = valor atual menos o custo total (${brl0(custoInv(x))}: o que já pagou mais o que falta).</p>` : ''}
    <p class="small" style="margin:10px 0 0">${[x.aporte ? (ehBem(x) || ['consorcio', 'capitalizacao'].includes(x.tipo) ? 'Parcela de ' : 'Aporte de ') + brl0(x.aporte) + '/mês' : '', n ? n + ' parcela(s) restante(s)' : '', num(x.aPagar) ? 'falta pagar ' + brl0(x.aPagar) : '', x.vencimento ? 'vence em ' + pd(x.vencimento).toLocaleDateString('pt-BR') : '', x.liquidez ? 'resgate: ' + x.liquidez.toLowerCase() : ''].filter(Boolean).join(' · ')}</p>
    ${x.aporte ? `<button class="btn ${(x.aportes || []).includes(k) ? 'sec' : ''} full" data-ap="${x.id}" style="margin-top:10px">${(x.aportes || []).includes(k) ? 'Aporte deste mês registrado ✓' : (ehBem(x) || ['consorcio', 'capitalizacao'].includes(x.tipo) ? 'Paguei a parcela deste mês' : 'Fiz o aporte deste mês')}</button>` : ''}</section>`; }).join('')
    : '<div class="empty">Cadastre suas aplicações, previdência, consórcios, títulos de capitalização e os bens que você está pagando, como um imóvel na planta.</div>'}
  <p class="note">O app só organiza o que você já tem e mostra a evolução. Ele não indica onde investir.</p>`;
};
/* ---------- Importar posição de investimentos (Excel, CSV ou PDF) ---------- */
const carregarLib = (src, glob) => new Promise((ok, err) => {
  if (window[glob]) return ok(window[glob]);
  const s = document.createElement('script'); s.src = src; s.onload = () => ok(window[glob]); s.onerror = () => err(new Error('lib')); document.head.appendChild(s);
});
function tipoPorTexto(t) {
  const n = norm(t);
  if (/TESOURO|CDB|LCI|LCA|LC |CRI|CRA|DEBENTURE|RENDA FIXA|LF /.test(n)) return 'rendafixa';
  if (/FUNDO IMOB|FII|ACAO|ACOES|ETF|BDR|ON$|PN$|UNIT/.test(n)) return 'acoes';
  if (/FUNDO/.test(n)) return 'fundos';
  if (/PREVID|PGBL|VGBL/.test(n)) return 'previdencia';
  if (/POUPANCA/.test(n)) return 'poupanca';
  if (/CONSORCIO/.test(n)) return 'consorcio';
  if (/CAPITALIZ/.test(n)) return 'capitalizacao';
  if (/BITCOIN|CRIPTO|ETHEREUM/.test(n)) return 'cripto';
  return 'outro';
}
/* Lê uma tabela (linhas de células) e acha nome e valor pela linha de cabeçalho. */
function posicoesDeTabela(linhas, aba) {
  const out = [];
  let hi = -1, cN = -1, cV = -1, cA = -1, cI = -1, cVc = -1;
  for (let i = 0; i < Math.min(linhas.length, 30); i++) {
    const h = linhas[i].map(c => norm(c));
    const v = ['VALOR ATUALIZADO CURVA', 'VALOR ATUALIZADO', 'VALOR LIQUIDO', 'VALOR BRUTO', 'SALDO BRUTO', 'SALDO LIQUIDO', 'SALDO ATUAL', 'SALDO', 'POSICAO', 'VALOR DE MERCADO', 'VALOR TOTAL', 'VALOR']
      .map(n => h.findIndex(c => c === n || c.startsWith(n))).find(x => x >= 0);
    const n = ['PRODUTO', 'ATIVO', 'NOME', 'DESCRICAO', 'PAPEL', 'TITULO', 'CODIGO DE NEGOCIACAO', 'APLICACAO', 'FUNDO'].map(x => h.findIndex(c => c === x || c.startsWith(x))).find(x => x >= 0);
    if (v != null && n != null) {
      hi = i; cN = n; cV = v; cA = h.findIndex(c => /^VALOR APLICADO|^VALOR INVESTIDO|^CUSTO|^VALOR DE APLICACAO/.test(c)); cI = h.findIndex(c => /^INSTITUICAO|^CORRETORA|^EMISSOR/.test(c)); cVc = h.findIndex(c => /^VENCIMENTO|^DATA DE VENCIMENTO/.test(c));
      break;
    }
  }
  if (hi < 0) return out;
  for (const r of linhas.slice(hi + 1)) {
    const nome = String(r[cN] ?? '').trim(), raw = r[cV];
    if (!nome || /^TOTAL|^SUBTOTAL/.test(norm(nome))) continue;
    const valor = typeof raw === 'number' ? raw : valorBR(raw);
    if (!(valor > 0)) continue;
    const ap = cA >= 0 ? (typeof r[cA] === 'number' ? r[cA] : valorBR(r[cA])) : NaN;
    const vc = cVc >= 0 ? (r[cVc] instanceof Date ? iso(r[cVc]) : dataBR(r[cVc])) : null;
    out.push({nome, valor, aplicado: ap > 0 ? ap : null, inst: cI >= 0 ? String(r[cI] ?? '').trim() : '', venc: vc, tipo: tipoPorTexto(aba + ' ' + nome), aba});
  }
  return out;
}
async function lerPosicaoArquivo(f) {
  const nome = f.name.toLowerCase();
  if (/\.pdf$/.test(nome)) {
    const linhas = await pdfLinhas(f, 20);
    if (!linhas) return {itens: [], pdf: true};
    const out = [];
    for (const l of linhas) {
      const m = l.match(/^(.*?[A-Za-zÀ-ú].*?)\s+(?:R\$\s*)?(-?\d{1,3}(?:\.\d{3})*,\d{2})(?:\s.*)?$/);
      if (!m) continue;
      const nm = m[1].replace(/\s+\d[\d.,%/ -]*$/, '').trim(), v = valorBR(m[2]);
      if (nm.length < 3 || !(v > 0) || /^(TOTAL|SALDO TOTAL|SUBTOTAL|DATA|PAGINA)/.test(norm(nm))) continue;
      out.push({nome: nm.slice(0, 80), valor: v, aplicado: null, inst: '', venc: null, tipo: tipoPorTexto(nm), pdf: true});
    }
    return {itens: out, pdf: true};
  }
  if (/\.(csv|txt)$/.test(nome)) {
    const t = await f.text(), linhas = t.replace(/^\uFEFF/, '').split(/\r?\n/).filter(x => x.trim());
    const sep = [';', '\t', ','].sort((a, b) => (linhas[0].split(b).length) - (linhas[0].split(a).length))[0];
    return {itens: posicoesDeTabela(linhas.map(l => splitCSV(l, sep)), '')};
  }
  const XLSX = await carregarLib('libs/xlsx.full.min.js', 'XLSX');
  const wb = XLSX.read(new Uint8Array(await f.arrayBuffer()), {type: 'array', cellDates: true});
  let itens = [];
  for (const aba of wb.SheetNames) itens = itens.concat(posicoesDeTabela(XLSX.utils.sheet_to_json(wb.Sheets[aba], {header: 1, raw: true, defval: ''}), aba));
  return {itens};
}
function casarInvestimento(p) {
  const pn = norm(p.nome).split(' ').filter(w => w.length > 2);
  let melhor = null, nota = 0;
  for (const x of S.investimentos) {
    const xn = norm(x.nome);
    if (xn === norm(p.nome)) return x.id;
    const xw = xn.split(' ').filter(w => w.length > 2), pj = norm(p.nome);
    const n = Math.max(pn.filter(w => xn.includes(w)).length / Math.max(1, pn.length), xw.length ? xw.filter(w => pj.includes(w)).length / xw.length : 0);
    if (n > nota) { nota = n; melhor = x.id; }
  }
  return nota >= .6 ? melhor : '';
}
let posPendente = null;
function telaPosicao() {
  const p = posPendente;
  sheet(`<h3>Confira antes de salvar</h3>
    <p class="small mute">${p.itens.length} posição(ões) em ${esc(p.nome)}.${p.pdf ? ' No PDF, o app tenta achar os valores, mas pode errar: marque só o que for investimento e confira cada valor.' : ' Confira o valor e o que fazer com cada linha.'}</p>
    ${p.itens.map((it, i) => `<div class="card" style="padding:12px;margin:10px 0 0"><b style="font-size:14px">${esc(it.nome)}</b>${it.inst || it.aba ? `<div class="small mute">${esc([it.inst, it.aba].filter(Boolean).join(' · '))}</div>` : ''}
      <div class="grid2" style="margin-top:6px"><div><label class="f" for="pv${i}" style="margin-top:4px">Valor</label><input class="i" id="pv${i}" inputmode="decimal" value="${it.valor.toFixed(2).replace('.', ',')}"></div>
      <div><label class="f" for="pa${i}" style="margin-top:4px">O que fazer</label><select class="i" id="pa${i}"><option value="ignorar">Ignorar</option><option value="novo">Criar novo</option>
      ${S.investimentos.map(x => `<option value="${x.id}">Atualizar: ${esc(x.nome)}</option>`).join('')}</select></div></div></div>`).join('')}
    <div class="actions"><button class="btn" id="sv">Salvar saldos</button><button class="btn sec" data-fechar>Cancelar</button></div>`, s => {
    p.itens.forEach((it, i) => { const m = casarInvestimento(it); s.querySelector('#pa' + i).value = m || (p.pdf ? 'ignorar' : 'novo'); });
    s.querySelector('#sv').onclick = () => {
      const k = ym(hoje()); let at = 0, nv = 0;
      p.itens.forEach((it, i) => {
        const acao = s.querySelector('#pa' + i).value, v = valorBR(s.querySelector('#pv' + i).value);
        if (acao === 'ignorar' || !(v > 0)) return;
        if (acao === 'novo') {
          S.investimentos.push({id: uid(), nome: it.nome, tipo: it.tipo, instituicao: it.inst || '', aplicado: it.aplicado || v, saldo: v, aporte: 0, restantes: 0, aPagar: 0, vencimento: it.venc || '', liquidez: it.tipo === 'acoes' ? 'Na venda' : it.venc ? 'No vencimento' : 'Diária', rentab: '', hist: {[k]: v}, histPagar: {}, aportes: [], criado: k});
          nv++;
        } else {
          const x = S.investimentos.find(y => y.id === acao); if (!x) return;
          x.saldo = v; x.hist = x.hist || {}; x.hist[k] = v; if (it.aplicado && !num(x.aplicado)) x.aplicado = it.aplicado; if (it.venc && !x.vencimento) x.vencimento = it.venc; at++;
        }
      });
      posPendente = null; salvar(); fechar(); render(); toast(`${at} atualizado(s), ${nv} novo(s)`);
    };
  });
}
async function importarPosicao(f) {
  toast('Lendo o arquivo...');
  try {
    const r = await lerPosicaoArquivo(f);
    if (!r.itens.length) { toast(/\.pdf$/i.test(f.name) ? 'Não achei valores neste PDF. Use o Excel ou atualize à mão.' : 'Não achei posições neste arquivo. Confira se é o relatório de posição.'); return; }
    posPendente = {nome: f.name, itens: r.itens.slice(0, 60), pdf: !!r.pdf}; telaPosicao();
  } catch (e) { toast('Não consegui ler este arquivo. Tente o Excel do relatório de posição.'); }
}
async function exemploPosicao() {
  try {
    const XLSX = await carregarLib('libs/xlsx.full.min.js', 'XLSX'), wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Produto', 'Instituição', 'Indexador', 'Vencimento', 'Quantidade', 'Valor Aplicado', 'Valor Atualizado'],
      ['Tesouro IPCA+ 2035', 'CORRETORA EXEMPLO', 'IPCA', '15/05/2035', 3.2, 8000, 8795.4], ['Tesouro Selic 2029', 'CORRETORA EXEMPLO', 'SELIC', '01/03/2029', 0.4, 6000, 6230.1]]), 'Tesouro Direto');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Produto', 'Instituição', 'Emissor', 'Indexador', 'Vencimento', 'Quantidade', 'Valor Atualizado CURVA'],
      ['LCI - BANCO EXEMPLO', 'CORRETORA EXEMPLO', 'BANCO EXEMPLO', 'DI', '28/02/2027', 15, 16410.75], ['CDB - BANCO EXEMPLO', 'CORRETORA EXEMPLO', 'BANCO EXEMPLO', 'DI', '10/08/2028', 5, 5320.4]]), 'Renda Fixa');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet([['Produto', 'Instituição', 'Código de Negociação', 'Quantidade', 'Preço de Fechamento', 'Valor Atualizado'],
      ['FII EXEMPLO RENDA', 'CORRETORA EXEMPLO', 'XMPL11', 40, 98.5, 3940]]), 'Fundo de Investimento');
    const buf = XLSX.write(wb, {type: 'array', bookType: 'xlsx'});
    await importarPosicao(new File([buf], 'posicao-exemplo.xlsx'));
  } catch (e) { toast('Não consegui montar o exemplo.'); }
}

LIGAR.investimentos = el => {
  const k = ym(hoje());
  const f = v => v ? num(v).toFixed(2).replace('.', ',') : '';
  const ed = x => {
    const nv = !x; x = x || {id: uid(), nome: '', tipo: 'rendafixa', instituicao: '', aplicado: 0, saldo: 0, aporte: 0, restantes: 0, aPagar: 0, vencimento: '', liquidez: 'Diária', rentab: '', hist: {}, histPagar: {}, aportes: [], criado: k};
    sheet(`<h3>${nv ? 'Novo investimento' : 'Editar investimento'}</h3>
      <label class="f" for="tp">Tipo</label><select class="i" id="tp">${TIPOS_INV.map(t => `<option value="${t[0]}" ${t[0] === x.tipo ? 'selected' : ''}>${t[1]}</option>`).join('')}</select>
      <label class="f" for="nm">Nome</label><input class="i" id="nm" value="${esc(x.nome)}" placeholder="Ex.: CDB Banco X, Apartamento na planta, Consórcio do carro">
      <label class="f" for="in">Onde está</label><input class="i" id="in" value="${esc(x.instituicao)}" placeholder="Ex.: banco, corretora, construtora, administradora">
      <div class="grid2"><div><label class="f" for="ap" id="lap">Quanto aplicou ou já pagou</label><input class="i" id="ap" inputmode="decimal" value="${f(x.aplicado)}"></div>
      <div><label class="f" for="sd" id="lsd">Saldo ou valor atual</label><input class="i" id="sd" inputmode="decimal" value="${f(x.saldo)}"></div></div>
      <div class="grid2"><div><label class="f" for="mt">Aporte ou parcela por mês</label><input class="i" id="mt" inputmode="decimal" value="${f(x.aporte)}"></div>
      <div><label class="f" for="rs">Parcelas que faltam</label><input class="i" id="rs" type="number" min="0" value="${x.restantes || ''}"></div></div>
      <label class="f" for="pg">Quanto ainda falta pagar</label><input class="i" id="pg" inputmode="decimal" value="${f(x.aPagar)}" placeholder="Para imóvel, bem, consórcio ou título">
      <div class="grid2"><div><label class="f" for="vc">Vencimento ou fim do plano</label><input class="i" id="vc" type="date" value="${x.vencimento || ''}"></div>
      <div><label class="f" for="lq">Quando dá para resgatar</label><select class="i" id="lq">${LIQUIDEZ.map(q => `<option ${q === x.liquidez ? 'selected' : ''}>${q}</option>`).join('')}</select></div></div>
      <label class="f" for="rt">Rentabilidade combinada (opcional)</label><input class="i" id="rt" value="${esc(x.rentab)}" placeholder="Ex.: 105% do CDI, IPCA + 6%">
      <p class="note" style="margin-top:8px">Para imóvel ou bem em pagamento, o valor atual entra como bem e o que falta pagar entra como dívida no seu patrimônio.</p>
      <div class="actions"><button class="btn" id="sv">Salvar</button>${nv ? '' : '<button class="btn danger" id="del">Excluir</button>'}</div>`, s => {
      const lbl = () => { const b = tipoInv(s.querySelector('#tp').value)[2] === 'bem'; s.querySelector('#lap').textContent = b ? 'Quanto já pagou' : 'Quanto aplicou ou já pagou'; s.querySelector('#lsd').textContent = b ? 'Valor atual do bem' : 'Saldo ou valor atual'; };
      s.querySelector('#tp').onchange = lbl; lbl();
      s.querySelector('#sv').onclick = () => {
        Object.assign(x, {tipo: s.querySelector('#tp').value, nome: s.querySelector('#nm').value.trim() || tipoInv(s.querySelector('#tp').value)[1], instituicao: s.querySelector('#in').value.trim(),
          aplicado: valorBR(s.querySelector('#ap').value) || 0, saldo: valorBR(s.querySelector('#sd').value) || 0, aporte: valorBR(s.querySelector('#mt').value) || 0,
          restantes: Number(s.querySelector('#rs').value) || 0, aPagar: valorBR(s.querySelector('#pg').value) || 0, vencimento: s.querySelector('#vc').value, liquidez: s.querySelector('#lq').value, rentab: s.querySelector('#rt').value.trim()});
        x.hist = x.hist || {}; x.histPagar = x.histPagar || {}; x.hist[k] = x.saldo; x.histPagar[k] = x.aPagar;
        if (nv) S.investimentos.push(x); salvar(); fechar(); render(); toast('Salvo'); };
      const d = s.querySelector('#del'); if (d) d.onclick = () => { if (d.dataset.c) { S.investimentos = S.investimentos.filter(y => y.id !== x.id); salvar(); fechar(); render(); } else { d.dataset.c = 1; d.textContent = 'Toque de novo para excluir'; } };
    });
  };
  el.querySelector('#add').onclick = () => ed();
  el.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => ed(S.investimentos.find(x => x.id === b.dataset.ed)));
  const fp = el.querySelector('#fpos');
  el.querySelector('#imp').onclick = () => fp.click();
  fp.onchange = () => { const f = fp.files[0]; fp.value = ''; if (f) importarPosicao(f); };
  el.querySelector('#cmo').onclick = () => sheet(`<h3>Como baixar a posição dos investimentos</h3>
    <ol class="steps"><li>Entre na <b>Área do Investidor da B3</b> (site ou app, com seu CPF e a senha do gov.br).</li>
    <li>Vá em <b>Relatórios</b>, escolha <b>Posição</b> e o mês.</li><li>Baixe em <b>Excel</b> e importe aqui.</li></ol>
    <p class="small">A B3 junta o que você tem em todas as corretoras: ações, fundos imobiliários, Tesouro Direto e a renda fixa registrada lá. Muitas corretoras e bancos também deixam baixar a posição em Excel.</p>
    <p class="note">O PDF também é aceito, mas como cada banco monta o seu de um jeito, o app pode errar valores. Confira tudo antes de salvar. Consórcio, título de capitalização, previdência e imóvel na planta não aparecem na B3: atualize à mão.</p>
    <div class="actions"><button class="btn" id="ex">Testar com arquivo de exemplo</button><button class="btn sec" data-fechar>Fechar</button></div>`, s => { s.querySelector('#ex').onclick = () => { fechar(); exemploPosicao(); }; });
  el.querySelector('#att').onclick = () => {
    if (!S.investimentos.length) { ed(); return; }
    sheet(`<h3>Saldos de ${mesNome(k)}</h3><p class="small mute">Confira no app do banco, da corretora ou da construtora e corrija o que mudou.</p>
      ${S.investimentos.map(x => `<label class="f" for="u_${x.id}">${esc(x.nome)}</label><input class="i" id="u_${x.id}" data-u="${x.id}" inputmode="decimal" value="${f(x.saldo)}">`).join('')}
      <div class="actions"><button class="btn" id="sv">Salvar saldos</button></div>`, s => {
      s.querySelector('#sv').onclick = () => { s.querySelectorAll('[data-u]').forEach(i => { const x = S.investimentos.find(y => y.id === i.dataset.u); x.saldo = valorBR(i.value) || 0; x.hist = x.hist || {}; x.hist[k] = x.saldo; }); salvar(); fechar(); render(); toast('Saldos atualizados'); };
    });
  };
  el.querySelectorAll('[data-ap]').forEach(b => b.onclick = () => {
    const x = S.investimentos.find(y => y.id === b.dataset.ap); x.aportes = x.aportes || []; x.hist = x.hist || {}; x.histPagar = x.histPagar || {};
    const v = num(x.aporte);
    if (x.aportes.includes(k)) {
      x.aportes = x.aportes.filter(m => m !== k); x.aplicado -= v; if (!ehBem(x)) x.saldo -= v; if (num(x.aPagar) || x.pagouPagar) x.aPagar = num(x.aPagar) + v; if (x.desfRest) x.restantes += 1; x.desfRest = false;
      x.hist[k] = x.saldo; x.histPagar[k] = x.aPagar; S.tx = S.tx.filter(t => !(t.inv === x.id && ym(t.data) === k)); salvar(); render(); toast('Aporte desfeito'); return;
    }
    x.aportes.push(k); x.aplicado = num(x.aplicado) + v; if (!ehBem(x)) x.saldo = num(x.saldo) + v;
    x.pagouPagar = num(x.aPagar) > 0; if (x.pagouPagar) x.aPagar = Math.max(0, num(x.aPagar) - v);
    x.desfRest = num(x.restantes) > 0; if (x.desfRest) x.restantes -= 1;
    x.hist[k] = x.saldo; x.histPagar[k] = x.aPagar;
    const ck = chave(x.nome);
    if (!S.tx.some(t => ym(t.data) === k && (t.k === ck || t.cat === 'aportes') && Math.abs(Math.abs(t.valor) - v) < 1)) S.tx.push({id: uid(), data: hoje(), desc: (ehBem(x) ? 'Parcela ' : 'Aporte ') + x.nome, valor: -v, cat: 'aportes', k: ck, conta: '', origem: 'investimento', inv: x.id});
    salvar(); render(); toast('Registrado: ' + brl0(v));
  });
};

/* ---------- Dívidas e empréstimos ---------- */
const TIPOS_DIV = ['Financiamento', 'Empréstimo', 'Consignado', 'Compra parcelada', 'Cheque especial', 'Cartão rotativo', 'Acordo de dívida', 'Outro'];
function saldoDivida(d, k) {
  const ks = Object.keys(d.hist || {}).filter(m => m <= k).sort();
  if (ks.length) return num(d.hist[ks[ks.length - 1]]);
  return d.criado && k < d.criado ? 0 : num(d.saldo);
}
function totalDividas(k) { return S.dividas.reduce((s, d) => s + saldoDivida(d, k), 0); }
function mesesParaQuitar(d) {
  if (num(d.saldo) <= 0) return 0;
  if (num(d.restantes) > 0) return num(d.restantes);
  const j = num(d.juros) / 100, p = num(d.parcela);
  if (!p) return null;
  if (!j) return Math.ceil(num(d.saldo) / p);
  if (j * num(d.saldo) >= p) return Infinity;
  return Math.ceil(-Math.log(1 - j * num(d.saldo) / p) / Math.log(1 + j));
}
function rendaMedia() {
  const ms = [1, 2, 3].map(i => resumoMes(addMes(ym(hoje()), -i)).ent).filter(v => v > 0);
  return ms.length ? ms.reduce((a, b) => a + b, 0) / ms.length : resumoMes(ym(hoje())).ent;
}
let ordemDiv = 'juros';
TELAS.dividas = () => {
  const k = ym(hoje()), ativas = S.dividas.filter(d => num(d.saldo) > 0);
  const tot = ativas.reduce((s, d) => s + num(d.saldo), 0), parc = ativas.reduce((s, d) => s + num(d.parcela), 0), renda = rendaMedia();
  const pct = renda ? parc / renda * 100 : 0;
  const ord = ativas.slice().sort((a, b) => ordemDiv === 'juros' ? num(b.juros) - num(a.juros) : num(a.saldo) - num(b.saldo));
  const quando = d => { const n = mesesParaQuitar(d); return n === Infinity ? '<span class="out">A parcela não cobre os juros</span>' : n == null ? '' : n === 0 ? 'Quitada' : `Acaba em ${mesNome(addMes(k, n))}`; };
  return `<section class="card hero"><div class="k">Total que você deve</div><div class="big">${brl0(tot)}</div>
    <div class="grid2" style="margin-top:10px"><div><div class="k">Parcelas por mês</div><div class="v">${brl0(parc)}</div></div>
    <div><div class="k">Da sua renda</div><div class="v ${pct > 30 ? 'out' : ''}">${renda ? pct.toLocaleString('pt-BR', {maximumFractionDigits: 1}) + '%' : '-'}</div></div></div>
    ${pct > 30 ? '<p class="small" style="margin:10px 0 0;color:#ffb0a6">Mais de 30% da renda vai para dívidas. Vale priorizar quitar ou renegociar.</p>' : ''}</section>
  ${ativas.length > 1 ? `<section class="card"><h3>Qual quitar primeiro</h3>
    <div class="seg" style="margin-top:10px"><button data-ord="juros" class="${ordemDiv === 'juros' ? 'on' : ''}">Maior juros</button><button data-ord="saldo" class="${ordemDiv === 'saldo' ? 'on' : ''}">Menor saldo</button></div>
    <p class="small mute" style="margin-top:8px">${ordemDiv === 'juros' ? 'Pagar primeiro a dívida com juros mais altos é o que mais economiza dinheiro.' : 'Quitar primeiro a menor dívida dá vitórias rápidas e libera parcelas mais cedo.'} Use qualquer dinheiro extra na primeira da lista.</p>
    <ol class="steps" style="margin-top:8px">${ord.map(d => `<li><b>${esc(d.nome)}</b> · ${brl0(d.saldo)}${num(d.juros) ? ' · ' + num(d.juros).toLocaleString('pt-BR') + '% ao mês' : ''}</li>`).join('')}</ol></section>` : ''}
  ${S.dividas.map(d => { const pago = (d.pagos || []).includes(k);
    return `<section class="card"><div class="row sp"><h3>${esc(d.nome)}</h3><button class="link" data-ed="${d.id}">Editar</button></div>
    <p class="small mute" style="margin:2px 0 8px">${esc(d.tipo)}${d.credor ? ' · ' + esc(d.credor) : ''}${d.dia ? ' · vence dia ' + d.dia : ''}</p>
    <div class="grid3"><div><div class="k">Saldo</div><div class="v small">${brl0(d.saldo)}</div></div><div><div class="k">Parcela</div><div class="v small">${d.parcela ? brl0(d.parcela) : '-'}</div></div><div><div class="k">Juros</div><div class="v small">${num(d.juros) ? num(d.juros).toLocaleString('pt-BR') + '% a.m.' : '-'}</div></div></div>
    <p class="small" style="margin:10px 0 0">${num(d.restantes) ? num(d.restantes) + ' parcela(s) restante(s). ' : ''}${quando(d)}</p>
    ${num(d.saldo) > 0 && d.parcela ? `<button class="btn ${pago ? 'sec' : ''} full" data-pg="${d.id}" style="margin-top:10px">${pago ? 'Parcela deste mês paga ✓' : 'Paguei a parcela deste mês'}</button>` : ''}</section>`; }).join('') || '<div class="empty">Nenhuma dívida cadastrada. Se você tem financiamento, empréstimo ou compra parcelada, cadastre aqui para ver quando cada uma acaba.</div>'}
  <button class="btn dark full" id="add" style="margin-bottom:14px">Adicionar dívida</button>`;
};
LIGAR.dividas = el => {
  const k = ym(hoje());
  el.querySelectorAll('[data-ord]').forEach(b => b.onclick = () => { ordemDiv = b.dataset.ord; render(); });
  const ed = d => {
    const nv = !d; d = d || {id: uid(), nome: '', credor: '', tipo: 'Empréstimo', saldo: 0, parcela: 0, restantes: 0, juros: 0, dia: 10, hist: {}, pagos: [], criado: k};
    const f = v => v ? num(v).toFixed(2).replace('.', ',') : '';
    sheet(`<h3>${nv ? 'Nova dívida' : 'Editar dívida'}</h3>
      <label class="f" for="nm">Nome</label><input class="i" id="nm" value="${esc(d.nome)}" placeholder="Ex.: Financiamento do carro">
      <label class="f" for="cr">Com quem</label><input class="i" id="cr" value="${esc(d.credor)}" placeholder="Ex.: banco, financeira, loja">
      <label class="f" for="tp">Tipo</label><select class="i" id="tp">${TIPOS_DIV.map(t => `<option ${t === d.tipo ? 'selected' : ''}>${t}</option>`).join('')}</select>
      <div class="grid2"><div><label class="f" for="sd">Saldo devedor hoje</label><input class="i" id="sd" inputmode="decimal" value="${f(d.saldo)}"></div><div><label class="f" for="pc">Parcela por mês</label><input class="i" id="pc" inputmode="decimal" value="${f(d.parcela)}"></div></div>
      <div class="grid2"><div><label class="f" for="rs">Parcelas que faltam</label><input class="i" id="rs" type="number" min="0" value="${d.restantes || ''}"></div><div><label class="f" for="jr">Juros ao mês (%)</label><input class="i" id="jr" inputmode="decimal" value="${d.juros ? String(d.juros).replace('.', ',') : ''}" placeholder="Ex.: 1,9"></div></div>
      <label class="f" for="di">Dia do vencimento</label><input class="i" id="di" type="number" min="1" max="31" value="${d.dia || ''}">
      <p class="note" style="margin-top:8px">Os juros ao mês aparecem no contrato ou no app do banco, como taxa mensal ou CET.</p>
      <div class="actions"><button class="btn" id="sv">Salvar</button>${nv ? '' : '<button class="btn danger" id="del">Excluir</button>'}</div>`, x => {
      x.querySelector('#sv').onclick = () => {
        Object.assign(d, {nome: x.querySelector('#nm').value.trim() || x.querySelector('#tp').value, credor: x.querySelector('#cr').value.trim(), tipo: x.querySelector('#tp').value,
          saldo: valorBR(x.querySelector('#sd').value) || 0, parcela: valorBR(x.querySelector('#pc').value) || 0, restantes: Number(x.querySelector('#rs').value) || 0,
          juros: valorBR(x.querySelector('#jr').value) || 0, dia: Math.min(31, Math.max(1, Number(x.querySelector('#di').value) || 1))});
        d.hist = d.hist || {}; d.hist[k] = d.saldo;
        if (nv) S.dividas.push(d); salvar(); fechar(); render(); };
      const dl = x.querySelector('#del'); if (dl) dl.onclick = () => { if (dl.dataset.c) { S.dividas = S.dividas.filter(y => y.id !== d.id); salvar(); fechar(); render(); } else { dl.dataset.c = 1; dl.textContent = 'Toque de novo para excluir'; } };
    });
  };
  el.querySelector('#add').onclick = () => ed();
  el.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => ed(S.dividas.find(d => d.id === b.dataset.ed)));
  el.querySelectorAll('[data-pg]').forEach(b => b.onclick = () => {
    const d = S.dividas.find(y => y.id === b.dataset.pg); d.pagos = d.pagos || []; d.hist = d.hist || {};
    if (d.pagos.includes(k)) { d.pagos = d.pagos.filter(m => m !== k); if (d.antes && d.antes[k]) { d.saldo = d.antes[k].saldo; d.restantes = d.antes[k].restantes; } d.hist[k] = d.saldo; S.tx = S.tx.filter(t => !(t.divida === d.id && ym(t.data) === k)); salvar(); render(); toast('Pagamento desfeito'); return; }
    d.antes = d.antes || {}; d.antes[k] = {saldo: d.saldo, restantes: d.restantes};
    d.saldo = Math.max(0, Math.round((num(d.saldo) * (1 + num(d.juros) / 100) - num(d.parcela)) * 100) / 100);
    if (num(d.restantes) > 0) { d.restantes -= 1; if (d.restantes === 0) d.saldo = 0; }
    d.hist[k] = d.saldo; d.pagos.push(k);
    const ck = chave(d.nome);
    if (!S.tx.some(t => ym(t.data) === k && (t.k === ck || t.cat === 'dividas') && Math.abs(Math.abs(t.valor) - d.parcela) < 1)) {
      const [y, m] = k.split('-').map(Number);
      S.tx.push({id: uid(), data: `${k}-${pad(Math.min(d.dia || 1, new Date(y, m, 0).getDate()))}`, desc: 'Parcela ' + d.nome, valor: -num(d.parcela), cat: 'dividas', k: ck, conta: '', origem: 'divida', divida: d.id});
    }
    salvar(); render(); toast(d.saldo ? 'Saldo atualizado: ' + brl0(d.saldo) : 'Dívida quitada!');
  });
};

/* ---------- Score de crédito ---------- */
const FAIXAS = [[0, 300, 'Baixo', 'var(--out)'], [301, 500, 'Regular', 'var(--warn)'], [501, 700, 'Bom', 'var(--navy2)'], [701, 1000, 'Excelente', 'var(--in)']];
const faixa = v => FAIXAS.find(f => v >= f[0] && v <= f[1]) || FAIXAS[0];
TELAS.score = () => {
  const l = S.score.slice().sort((a, b) => a.data < b.data ? -1 : 1), u = l[l.length - 1], a = l[l.length - 2];
  const hist = l.slice(-12).map(s => ({mes: ym(s.data), v: s.valor}));
  return `<section class="card hero">${u ? `<div class="k">Seu score (${esc(u.fonte)}, ${pd(u.data).toLocaleDateString('pt-BR')})</div><div class="big">${u.valor}</div>
      <div class="row" style="gap:8px;margin-top:4px"><span class="pill" style="background:${faixa(u.valor)[3]};color:#fff">${faixa(u.valor)[2]}</span>${a ? `<span class="small mute">${u.valor - a.valor >= 0 ? '+' : ''}${u.valor - a.valor} pontos desde a última anotação</span>` : ''}</div>
      <div class="scale">${FAIXAS.map(f => `<i style="background:${f[3]};flex:${f[1] - f[0] + 1}"></i>`).join('')}<b style="left:${u.valor / 10}%"></b></div>`
    : '<div class="k">Seu score</div><p style="margin:6px 0 0">Anote aqui o seu score e acompanhe a evolução mês a mês.</p>'}</section>
  <section class="card"><h3>Como ver o seu score</h3><p class="small" style="margin-top:6px">O Serasa não libera o score para outros apps. Confira no app ou no site do Serasa, que é gratuito para você, e anote aqui uma vez por mês.</p>
    <div class="actions" style="margin-top:8px"><a class="btn sec" href="https://www.serasa.com.br/score/" target="_blank" rel="noopener">Abrir o Serasa</a><button class="btn" id="add">Anotar meu score</button></div></section>
  ${hist.length > 1 ? `<section class="card"><h3>Evolução</h3>${grafScore(hist)}</section>` : ''}
  ${l.length ? `<section class="card"><h3>Anotações</h3><ul class="list">${l.slice().reverse().map(s => `<li data-ed="${s.id}"><div class="d"><b>${s.valor} · ${faixa(s.valor)[2]}</b><span>${esc(s.fonte)} · ${pd(s.data).toLocaleDateString('pt-BR')}</span></div><span class="mute">›</span></li>`).join('')}</ul></section>` : ''}
  <section class="card"><h3>O que ajuda o score</h3><ul class="steps" style="margin-top:8px"><li>Pagar contas e parcelas em dia.</li><li>Manter o Cadastro Positivo ativo.</li><li>Negociar e quitar dívidas em atraso.</li><li>Manter seus dados atualizados nos birôs de crédito.</li><li>Evitar pedir crédito em muitos lugares ao mesmo tempo.</li></ul>
    <p class="note">Faixas do Serasa: baixo até 300, regular de 301 a 500, bom de 501 a 700 e excelente acima de 700.</p></section>`;
};
function grafScore(h) {
  const E = {a: 0, b: 1000, t: [0, 300, 500, 700, 1000], y: v => CH - MB - v / 1000 * (CH - MB - MT)};
  const bw = (CW - ML - 6) / h.length;
  let s = E.t.map(v => `<line x1="${ML}" x2="${CW - 4}" y1="${E.y(v)}" y2="${E.y(v)}" class="gl"/><text x="${ML - 5}" y="${E.y(v) + 3.5}" text-anchor="end" class="gt">${v}</text>`).join('');
  const pts = h.map((m, i) => [ML + i * bw + bw / 2, E.y(m.v), m]);
  s += `<polyline points="${pts.map(p => p[0] + ',' + p[1]).join(' ')}" fill="none" stroke="var(--navy2)" stroke-width="2.2"/>` + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="${faixa(p[2].v)[3]}"><title>${mesC(p[2].mes)}: ${p[2].v}</title></circle><text x="${p[0]}" y="${CH - 6}" text-anchor="middle" class="gt">${mesC(p[2].mes)}</text>`).join('');
  return `<svg class="ch" viewBox="0 0 ${CW} ${CH}" role="img">${s}</svg>`;
}
LIGAR.score = el => {
  const ed = s => {
    const nv = !s; s = s || {id: uid(), valor: '', data: hoje(), fonte: 'Serasa'};
    sheet(`<h3>${nv ? 'Anotar score' : 'Editar anotação'}</h3><label class="f" for="vl">Pontuação (0 a 1000)</label><input class="i" id="vl" type="number" min="0" max="1000" inputmode="numeric" value="${s.valor}">
      <label class="f" for="dt">Data</label><input class="i" id="dt" type="date" value="${s.data}">
      <label class="f" for="fn">Fonte</label><select class="i" id="fn">${['Serasa', 'Boa Vista', 'SPC', 'Quod', 'Outro'].map(f => `<option ${f === s.fonte ? 'selected' : ''}>${f}</option>`).join('')}</select>
      <div class="actions"><button class="btn" id="sv">Salvar</button>${nv ? '' : '<button class="btn danger" id="del">Excluir</button>'}</div>`, x => {
      setTimeout(() => nv && x.querySelector('#vl').focus(), 50);
      x.querySelector('#sv').onclick = () => { const v = Number(x.querySelector('#vl').value); if (!(v >= 0 && v <= 1000) || x.querySelector('#vl').value === '') { toast('Digite um número de 0 a 1000'); return; }
        Object.assign(s, {valor: Math.round(v), data: x.querySelector('#dt').value || hoje(), fonte: x.querySelector('#fn').value}); if (nv) S.score.push(s); salvar(); fechar(); render(); toast('Score anotado'); };
      const d = x.querySelector('#del'); if (d) d.onclick = () => { if (d.dataset.c) { S.score = S.score.filter(y => y.id !== s.id); salvar(); fechar(); render(); } else { d.dataset.c = 1; d.textContent = 'Toque de novo para excluir'; } };
    });
  };
  el.querySelector('#add').onclick = () => ed();
  el.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => ed(S.score.find(s => s.id === b.dataset.ed)));
};

/* ---------- Milhas e pontos ---------- */
const PROGRAMAS = ['Smiles', 'LATAM Pass', 'TudoAzul', 'Livelo', 'Esfera', 'AAdvantage', 'TAP Miles&Go', 'Átomos', 'Outro'];
function vencendo(dias) {
  const h = hoje(), out = [];
  for (const p of S.milhas.programas) for (const v of p.venc || []) { if (!v.data || !num(v.qtd)) continue; const d = diffDays(h, v.data); if (d >= 0 && d <= dias) out.push({p, ...v, d}); }
  return out.sort((a, b) => a.d - b.d);
}
TELAS.milhas = () => {
  const ps = S.milhas.programas, tot = ps.reduce((s, p) => s + num(p.saldo), 0), val = ps.reduce((s, p) => s + num(p.saldo) / 1000 * num(p.milheiro), 0);
  const vc = vencendo(90), k = ym(hoje()), r = resumoMes(k), cartoes = S.contas.filter(c => c.tipo === 'cartao');
  const est = c => { const gasto = S.tx.filter(t => ym(t.data) === k && t.conta === c.id && t.valor < 0).reduce((s, t) => s - t.valor, 0); return S.milhas.dolar && c.ppd ? Math.round(gasto / S.milhas.dolar * num(c.ppd)) : null; };
  return `<section class="card hero"><div class="k">Pontos e milhas</div><div class="big">${Math.round(tot).toLocaleString('pt-BR')}</div>
    <div class="small mute">${val ? 'Valem cerca de ' + brl0(val) + ' pelo valor do milheiro que você definiu' : 'Defina o valor do milheiro em cada programa para ver quanto valem'}</div></section>
  ${vc.length ? `<section class="card"><h3>Vencem nos próximos 90 dias</h3><ul class="list">${vc.map(v => `<li style="cursor:default"><div class="d"><b>${Math.round(num(v.qtd)).toLocaleString('pt-BR')} em ${esc(v.p.nome)}</b><span>${pd(v.data).toLocaleDateString('pt-BR')}</span></div><span class="pill ${v.d <= 30 ? 'r' : 'g'}">${v.d === 0 ? 'Hoje' : v.d + ' dias'}</span></li>`).join('')}</ul>
    <p class="small mute" style="margin-top:6px">Use, transfira ou renove antes do prazo para não perder.</p></section>` : ''}
  ${ps.map(p => `<section class="card"><div class="row sp"><h3>${esc(p.nome)}</h3><button class="link" data-ed="${p.id}">Editar</button></div>
    <div class="grid2" style="margin-top:6px"><div><div class="k">Saldo</div><div class="v">${Math.round(num(p.saldo)).toLocaleString('pt-BR')}</div></div><div><div class="k">Valor estimado</div><div class="v">${num(p.milheiro) ? brl0(num(p.saldo) / 1000 * num(p.milheiro)) : '-'}</div></div></div>
    ${p.atualizado ? `<p class="note" style="margin:8px 0 0">Saldo anotado em ${pd(p.atualizado).toLocaleDateString('pt-BR')}</p>` : ''}</section>`).join('') || '<div class="empty">Cadastre seus programas de pontos e de milhas aéreas para não perder pontos que vencem.</div>'}
  <button class="btn dark full" id="add" style="margin-bottom:14px">Adicionar programa</button>
  <section class="card"><h3>Cartões que pontuam</h3><p class="small mute" style="margin-top:4px">Informe quantos pontos cada cartão dá por dólar gasto. O app estima os pontos do mês pelo que você gastou no cartão.</p>
    <label class="f" for="dl">Cotação do dólar usada no cálculo</label><input class="i" id="dl" inputmode="decimal" placeholder="Ex.: 5,50" value="${S.milhas.dolar ? String(S.milhas.dolar).replace('.', ',') : ''}">
    ${cartoes.length ? `<ul class="list" style="margin-top:8px">${cartoes.map(c => { const e = est(c), pr = ps.find(p => p.id === c.programa);
      return `<li data-ct="${c.id}"><div class="d"><b>${esc(c.nome)}</b><span>${pr ? esc(pr.nome) + ' · ' : ''}${c.ppd ? String(c.ppd).replace('.', ',') + ' ponto(s) por dólar' : 'Toque para informar a pontuação'}</span></div><div class="a">${e != null ? e.toLocaleString('pt-BR') + ' pts' : ''}</div></li>`; }).join('')}</ul>
      <p class="note">Estimativa do mês de ${mesNome(k)}, com base nos gastos de cada cartão. Confira as regras do seu cartão.</p>` : '<p class="small mute" style="margin-top:8px">Cadastre seus cartões em Mais, Contas e cartões.</p>'}</section>`;
};
LIGAR.milhas = el => {
  el.querySelector('#dl').onchange = e => { S.milhas.dolar = valorBR(e.target.value) || 0; salvar(); render(); };
  const ed = p => {
    const nv = !p; p = p || {id: uid(), nome: '', saldo: 0, milheiro: 0, venc: [], atualizado: hoje()};
    const vv = (p.venc || []).concat([{}, {}, {}]).slice(0, 3);
    sheet(`<h3>${nv ? 'Novo programa' : 'Editar programa'}</h3>
      <label class="f">Programa</label><div class="chips" id="sug">${PROGRAMAS.map(n => `<button data-n="${n}" class="${p.nome === n ? 'on' : ''}">${n}</button>`).join('')}</div>
      <input class="i" id="nm" value="${esc(p.nome)}" placeholder="Nome do programa" style="margin-top:8px">
      <div class="grid2"><div><label class="f" for="sd">Saldo de pontos</label><input class="i" id="sd" type="number" min="0" inputmode="numeric" value="${p.saldo || ''}"></div>
      <div><label class="f" for="mh">Valor do milheiro (R$)</label><input class="i" id="mh" inputmode="decimal" placeholder="Ex.: 20,00" value="${p.milheiro ? String(p.milheiro).replace('.', ',') : ''}"></div></div>
      <label class="f">Pontos que vencem</label>${vv.map((v, i) => `<div class="grid2" style="margin-bottom:6px"><input class="i" id="vq${i}" type="number" min="0" placeholder="Quantidade" value="${v.qtd || ''}"><input class="i" id="vd${i}" type="date" value="${v.data || ''}"></div>`).join('')}
      <p class="note">O valor do milheiro é quanto você estima que mil pontos valem. Use o preço que você paga ou recebe por eles.</p>
      <div class="actions"><button class="btn" id="sv">Salvar</button>${nv ? '' : '<button class="btn danger" id="del">Excluir</button>'}</div>`, x => {
      x.querySelectorAll('[data-n]').forEach(b => b.onclick = () => { x.querySelector('#nm').value = b.dataset.n === 'Outro' ? '' : b.dataset.n; x.querySelectorAll('[data-n]').forEach(y => y.classList.toggle('on', y === b)); });
      x.querySelector('#sv').onclick = () => {
        Object.assign(p, {nome: x.querySelector('#nm').value.trim() || 'Programa', saldo: Number(x.querySelector('#sd').value) || 0, milheiro: valorBR(x.querySelector('#mh').value) || 0, atualizado: hoje(),
          venc: [0, 1, 2].map(i => ({qtd: Number(x.querySelector('#vq' + i).value) || 0, data: x.querySelector('#vd' + i).value})).filter(v => v.qtd && v.data)});
        if (nv) S.milhas.programas.push(p); salvar(); fechar(); render(); };
      const d = x.querySelector('#del'); if (d) d.onclick = () => { if (d.dataset.c) { S.milhas.programas = S.milhas.programas.filter(y => y.id !== p.id); salvar(); fechar(); render(); } else { d.dataset.c = 1; d.textContent = 'Toque de novo para excluir'; } };
    });
  };
  el.querySelector('#add').onclick = () => ed();
  el.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => ed(S.milhas.programas.find(p => p.id === b.dataset.ed)));
  el.querySelectorAll('[data-ct]').forEach(li => li.onclick = () => {
    const c = S.contas.find(y => y.id === li.dataset.ct);
    sheet(`<h3>${esc(c.nome)}</h3><label class="f" for="pg">Programa onde caem os pontos</label><select class="i" id="pg"><option value="">Nenhum</option>${S.milhas.programas.map(p => `<option value="${p.id}" ${p.id === c.programa ? 'selected' : ''}>${esc(p.nome)}</option>`).join('')}</select>
      <label class="f" for="pp">Pontos por dólar gasto</label><input class="i" id="pp" inputmode="decimal" placeholder="Ex.: 2,2" value="${c.ppd ? String(c.ppd).replace('.', ',') : ''}">
      <div class="actions"><button class="btn" id="sv">Salvar</button></div>`, x => {
      x.querySelector('#sv').onclick = () => { c.programa = x.querySelector('#pg').value; c.ppd = valorBR(x.querySelector('#pp').value) || 0; salvar(); fechar(); render(); };
    });
  });
};

function painelCredito() {
  const ativas = S.dividas.filter(d => num(d.saldo) > 0), parc = ativas.reduce((a, d) => a + num(d.parcela), 0), renda = rendaMedia();
  const sc = S.score.slice().sort((a, b) => a.data < b.data ? -1 : 1).pop(), pts = S.milhas.programas.reduce((a, p) => a + num(p.saldo), 0), vc = vencendo(60);
  return `<section class="card"><h3>Dívidas, score e milhas</h3><div class="grid3" style="margin-top:10px">
    <div data-ir="dividas" style="cursor:pointer"><div class="k">Dívidas</div><div class="v small out">${brl0(ativas.reduce((a, d) => a + num(d.saldo), 0))}</div><div class="small mute">${parc ? brl0(parc) + '/mês' + (renda ? ' · ' + Math.round(parc / renda * 100) + '% da renda' : '') : 'Cadastrar'}</div></div>
    <div data-ir="score" style="cursor:pointer"><div class="k">Score</div><div class="v small">${sc ? sc.valor : '-'}</div><div class="small mute">${sc ? faixa(sc.valor)[2] : 'Anotar'}</div></div>
    <div data-ir="milhas" style="cursor:pointer"><div class="k">Milhas e pontos</div><div class="v small">${curto(pts)}</div><div class="small ${vc.length ? 'out' : 'mute'}">${vc.length ? vc.length + ' lote(s) vencendo' : S.milhas.programas.length ? 'Nada vencendo' : 'Cadastrar'}</div></div></div></section>`;
}
TELAS.movimentos = () => {
  const b = norm(V.busca);
  const l = S.tx.filter(t => ym(t.data) === V.mes && (!b || norm(t.desc).includes(b) || norm(catOf(t.cat).n).includes(b))).sort((a, c) => a.data < c.data ? 1 : -1);
  const dias = {}; for (const t of l) (dias[t.data] = dias[t.data] || []).push(t);
  return `<div class="acts"><button class="btn" data-ir="importar">${svgI('up')}Importar extrato ou fatura</button><button class="btn sec" data-novo2>+ Lançar à mão</button></div>
  <div class="month"><button data-m="-1" aria-label="Mês anterior">‹</button><b>${mesNome(V.mes)}</b><button data-m="1" aria-label="Próximo mês">›</button></div>
  <input class="search" id="busca" type="search" placeholder="Buscar por descrição ou categoria" value="${esc(V.busca)}">
  ${l.length ? Object.entries(dias).map(([d, ts]) => `<div class="day">${diaNome(d)}</div><div class="card" style="padding:4px 14px;margin-bottom:6px"><ul class="list">
    ${ts.map(t => { const c = catOf(t.cat); return `<li data-tx="${t.id}"><i class="dot" style="background:${c.c}"></i><div class="d"><b>${esc(t.desc)}</b><span>${c.n}${t.conta ? ' · ' + esc((S.contas.find(x => x.id === t.conta) || {}).nome || '') : ''}</span></div><div class="a ${t.valor > 0 ? 'in' : ''}">${brl(t.valor)}</div></li>`; }).join('')}</ul></div>`).join('')
    : `<div class="empty">Nenhum movimento neste mês.<br><button class="link" data-ir="importar">Importar extrato</button></div>`}`;
};
LIGAR.movimentos = el => {
  LIGAR.painel(el);
  const i = el.querySelector('#busca');
  i.oninput = () => { V.busca = i.value; const pos = i.selectionStart; render(); const n = $('#busca'); n.focus(); n.setSelectionRange(pos, pos); };
  el.querySelectorAll('[data-tx]').forEach(li => li.onclick = () => editarTx(S.tx.find(t => t.id === li.dataset.tx)));
};

function editarTx(t) {
  const novoTx = !t;
  t = t || {id: uid(), data: hoje(), desc: '', valor: -0, cat: 'outros', origem: 'manual', conta: S.contas[0]?.id || ''};
  let tipo = t.valor > 0 ? 'e' : 's', cat = t.cat;
  sheet(`<h3>${novoTx ? 'Lançar movimento' : 'Movimento'}</h3>
    <div class="seg"><button data-tp="s" class="${tipo === 's' ? 'on' : ''}">Saída</button><button data-tp="e" class="${tipo === 'e' ? 'on' : ''}">Entrada</button></div>
    <label class="f" for="vl">Valor</label><input class="i" id="vl" inputmode="decimal" placeholder="0,00" value="${t.valor ? Math.abs(t.valor).toFixed(2).replace('.', ',') : ''}">
    <label class="f" for="ds">Descrição</label><input class="i" id="ds" value="${esc(t.desc)}" placeholder="Ex.: Padaria">
    <label class="f" for="dt">Data</label><input class="i" id="dt" type="date" value="${t.data}">
    <label class="f">Categoria</label><div class="chips" id="cts">${CATS.map(c => `<button data-c="${c.id}" class="${c.id === cat ? 'on' : ''}">${c.n}</button>`).join('')}</div>
    <label class="row small" style="margin-top:14px;gap:8px"><input type="checkbox" id="ext" ${t.extra ? 'checked' : ''} style="width:22px;height:22px"> Gasto fora da rotina (extraordinário)</label>
    ${!novoTx ? `<label class="row small" style="margin-top:14px;gap:8px"><input type="checkbox" id="todos" style="width:22px;height:22px"> Usar esta categoria sempre que aparecer "${esc(t.k || chave(t.desc))}"</label>` : ''}
    <div class="actions"><button class="btn" id="sv">Salvar</button>${!novoTx ? '<button class="btn danger" id="del">Excluir</button>' : '<button class="btn sec" data-fechar>Cancelar</button>'}</div>`, el => {
    el.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => { tipo = b.dataset.tp; el.querySelectorAll('[data-tp]').forEach(x => x.classList.toggle('on', x === b)); });
    el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cat = b.dataset.c; el.querySelectorAll('[data-c]').forEach(x => x.classList.toggle('on', x === b)); });
    if (novoTx) setTimeout(() => el.querySelector('#vl').focus(), 50);
    el.querySelector('#sv').onclick = () => {
      const v = valorBR(el.querySelector('#vl').value);
      if (!v) { toast('Digite o valor'); return; }
      const desc = el.querySelector('#ds').value.trim() || catOf(cat).n;
      const auto = novoTx && cat === 'outros' ? categorizar(desc, tipo === 's' ? -1 : 1) : cat;
      Object.assign(t, {valor: tipo === 's' ? -Math.abs(v) : Math.abs(v), desc, data: el.querySelector('#dt').value || hoje(), cat: auto, k: chave(desc), extra: el.querySelector('#ext').checked});
      if (novoTx) S.tx.push(t);
      if (el.querySelector('#todos')?.checked) {
        S.regras = S.regras.filter(r => r.m !== t.k).concat({m: t.k, c: cat});
        let n = 0; for (const x of S.tx) if (x.k === t.k) { x.cat = cat; n++; }
        toast(`Categoria aplicada a ${n} movimento(s)`);
      } else toast('Salvo');
      salvar(); fechar(); render();
    };
    const del = el.querySelector('#del');
    if (del) del.onclick = () => {
      if (del.dataset.c) { S.tx = S.tx.filter(x => x.id !== t.id); salvar(); fechar(); render(); toast('Movimento excluído'); }
      else { del.dataset.c = 1; del.textContent = 'Toque de novo para excluir'; }
    };
  });
}


TELAS.raiox = () => {
  const todas = recorrentes(), rec = todas.filter(r => !r.fixa), fixas = todas.filter(r => r.fixa), dup = duplicadas(), tf = tarifas(3);
  const totM = rec.reduce((s, x) => s + x.mensal, 0);
  return `<section class="card hero"><div class="k">Assinaturas e serviços que se repetem todo mês</div><div class="big">${brl(totM)}</div>
    <div class="small mute">${brl(totM * 12)} por ano</div></section>
  <section class="card"><h3>Assinaturas e serviços</h3><p class="small mute" style="margin-top:4px">Para cada item, decida: mantenho ou vou cancelar.</p>
    ${rec.length ? `<ul class="list">${rec.map(r => { const m = S.marcas.assin[r.k];
      return `<li style="cursor:default;flex-wrap:wrap"><div class="d"><b>${esc(r.desc)}</b><span>${catOf(r.cat).n} · ${brl(r.anual)} por ano</span></div><div class="a">${brl(r.mensal)}</div>
      <div class="chips" style="width:100%"><button data-as="${esc(r.k)}" data-v="manter" class="${m === 'manter' ? 'on' : ''}">Mantenho</button><button data-as="${esc(r.k)}" data-v="cancelar" class="${m === 'cancelar' ? 'on' : ''}">Vou cancelar</button></div></li>`; }).join('')}</ul>`
      : '<div class="empty">Importe pelo menos dois meses de extrato ou fatura para o app achar o que se repete.</div>'}
    ${rec.some(r => S.marcas.assin[r.k] === 'cancelar') ? `<p class="small" style="margin-top:10px"><b>Economia se cancelar o que marcou:</b> ${brl(rec.filter(r => S.marcas.assin[r.k] === 'cancelar').reduce((s, r) => s + r.anual, 0))} por ano</p>` : ''}
  </section>
  <section class="card"><h3>Possíveis cobranças em dobro</h3><p class="small mute" style="margin-top:4px">Mesmo valor, mesmo lugar, em até 3 dias.</p>
    ${dup.length ? `<ul class="list">${dup.map(d => `<li style="cursor:default;flex-wrap:wrap"><div class="d"><b>${esc(d.a.desc)}</b><span>${pd(d.a.data).toLocaleDateString('pt-BR')} e ${pd(d.b.data).toLocaleDateString('pt-BR')}</span></div><div class="a out">2 × ${brl(-d.a.valor)}</div>
      <div class="chips" style="width:100%"><button data-dok="${d.id}">É normal</button><button data-ir="guia">Vou contestar</button></div></li>`).join('')}</ul>`
      : '<div class="empty">Nenhuma cobrança repetida para conferir.</div>'}</section>
  ${fixas.length ? `<section class="card"><h3>Contas fixas que também se repetem</h3><ul class="list">${fixas.map(r => `<li style="cursor:default"><div class="d"><b>${esc(r.desc)}</b><span>${catOf(r.cat).n}</span></div><div class="a">${brl(r.mensal)}</div></li>`).join('')}</ul></section>` : ''}
  <section class="card"><h3>Tarifas e juros</h3><p style="margin-top:6px">Nos últimos 3 meses você pagou <b class="out">${brl(tf)}</b> em tarifas, juros, IOF e anuidade.</p>
    <p class="small mute">Muitas dessas cobranças caem com um pedido ao banco ou com a troca de pacote de serviços.</p>
    <button class="link" data-ir="guia">Guia de cobrança indevida</button></section>`;
};
LIGAR.raiox = el => {
  ligarComuns(el);
  el.querySelectorAll('[data-as]').forEach(b => b.onclick = () => {
    const k = b.dataset.as; S.marcas.assin[k] = b.dataset.v;
    if (b.dataset.v === 'cancelar') { const r = recorrentes().find(x => x.k === k);
      if (r && !S.acoes.some(a => a.origem === k)) { S.acoes.push({id: uid(), titulo: 'Cancelar ' + r.desc, detalhe: '', area: catOf(r.cat).n, impacto: r.mensal, prazo: addDays(hoje(), 7), status: 'Pendente', origem: k}); toast('Foi para o seu plano de ação'); } }
    salvar(); render(); });
  el.querySelectorAll('[data-dok]').forEach(b => b.onclick = () => { S.marcas.dup[b.dataset.dok] = 'ok'; salvar(); render(); toast('Marcada como normal'); });
};


TELAS.jornada = () => {
  const dl = diaLiberado(), f = S.jornada.feitas, feitas = Object.keys(f).length, seq = sequencias(), cq = conquistas();
  const sem = ['Semana 1: Enxergar', 'Semana 2: Cortar', 'Semana 3: Planejar'];
  return `<section class="card hero"><div class="row sp"><div><div class="k">${esc(NOME.jornada)}</div><div class="big">${feitas} de 21</div></div>
    <div style="text-align:right"><div class="k">Pontos</div><div class="v gold">${pontos()}</div><div class="k" style="margin-top:4px">Sequência</div><div class="v">${seq.atual} dia(s)</div></div></div>
    <div class="prog" style="margin-top:12px"><i style="width:${feitas / 21 * 100}%"></i></div></section>
  ${feitas === 21 ? `<section class="card"><h3>Desafio concluído</h3><p class="small mute">Seu selo está pronto.</p><button class="btn full" id="selo">Ver meu selo</button></section>` : ''}
  ${sem.map((s, w) => `<section class="card"><h3>${s}</h3>${MISSOES.slice(w * 7, w * 7 + 7).map((m, i) => { const n = w * 7 + i + 1, ok = f[n], lock = n > dl;
    return `<div class="mission ${ok ? 'ok' : lock ? 'lock' : 'now'}" data-mi="${n}" ${lock ? 'aria-disabled="true"' : ''}><div class="n">${ok ? '✓' : n}</div>
      <div class="d"><b>${esc(m.t)}</b><span class="small mute">${ok ? 'Concluída' : lock ? 'Libera ' + (S.jornada.inicio ? pd(addDays(S.jornada.inicio, n - 1)).toLocaleDateString('pt-BR', {day: 'numeric', month: 'short'}) : 'em breve') : 'Disponível'}</span></div></div>`; }).join('')}</section>`).join('')}
  <section class="card"><h3>Conquistas</h3><div class="badges" style="margin-top:10px">${CONQUISTAS.map(c => `<div class="badge ${cq[c.id] ? 'on' : ''}">${svg('medalha')}${c.n}</div>`).join('')}</div></section>`;
};
LIGAR.jornada = el => {
  if (!S.jornada.inicio) { S.jornada.inicio = hoje(); salvar(); }
  el.querySelectorAll('[data-mi]').forEach(d => d.onclick = () => { if (Number(d.dataset.mi) <= diaLiberado()) abrirMissao(Number(d.dataset.mi)); });
  el.querySelector('#selo')?.addEventListener('click', mostrarSelo);
};
function abrirMissao(n) {
  const m = MISSOES[n - 1], ok = S.jornada.feitas[n];
  sheet(`<span class="pill g">Dia ${n} de 21</span><h3 style="margin-top:10px">${esc(m.t)}</h3><p>${esc(m.x)}</p>
    ${m.nota ? `<label class="f" for="nt">${esc(m.nota)}</label><textarea class="i" id="nt" style="min-height:80px;font-size:16px">${esc(S.jornada.notas[n] || '')}</textarea>` : ''}
    <div class="actions"><button class="btn sec" id="ac">${esc(m.b)}</button><button class="btn" id="ok">${ok ? 'Missão concluída ✓' : 'Concluí a missão'}</button></div>`, el => {
    el.querySelector('#ac').onclick = () => { if (m.nota) S.jornada.notas[n] = el.querySelector('#nt').value; salvar(); if (m.a === 'novo') { fechar(); editarTx(); } else ir(m.a, 'jornada'); };
    el.querySelector('#ok').onclick = () => {
      if (m.nota) { S.jornada.notas[n] = el.querySelector('#nt').value.trim(); if (!S.jornada.notas[n]) { toast('Escreva sua resposta antes de concluir'); return; } }
      const antes = conquistas();
      if (!S.jornada.feitas[n]) S.jornada.feitas[n] = hoje();
      salvar(); fechar(); render();
      const depois = conquistas(), nova = CONQUISTAS.find(c => depois[c.id] && !antes[c.id]);
      toast(nova ? 'Nova conquista: ' + nova.n : (S.jornada.notas[n] !== undefined || ok ? 'Missão salva' : '+10 pontos'));
      if (n === 21 && Object.keys(S.jornada.feitas).length === 21) setTimeout(mostrarSelo, 400);
    };
  });
}
function mostrarSelo() {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const x = c.getContext('2d');
  x.fillStyle = '#0d2a52'; x.fillRect(0, 0, 1080, 1350);
  x.strokeStyle = '#f2c230'; x.lineWidth = 6; x.strokeRect(50, 50, 980, 1250); x.lineWidth = 2; x.strokeRect(70, 70, 940, 1210);
  const img = new Image();
  img.onload = () => {
    const w = 360, h = w * img.height / img.width; x.drawImage(img, 540 - w / 2, 170, w, h);
    x.textAlign = 'center'; x.fillStyle = '#c9d6ea'; x.font = '600 34px Montserrat, sans-serif'; x.fillText('EU CONCLUÍ A', 540, 650);
    x.fillStyle = '#f2c230'; let fs = 78; x.font = `800 ${fs}px Montserrat, sans-serif`; while (x.measureText(NOME.jornada.toUpperCase()).width > 900 && fs > 30) { fs -= 2; x.font = `800 ${fs}px Montserrat, sans-serif`; } x.fillText(NOME.jornada.toUpperCase(), 540, 750);
    x.fillStyle = '#ffffff'; x.font = '700 52px Montserrat, sans-serif'; x.fillText(capNome(L.nome || S.nome || ''), 540, 860);
    x.font = '500 34px Montserrat, sans-serif'; x.fillStyle = '#c9d6ea';
    x.fillText(`21 missões · ${pontos()} pontos`, 540, 940);
    x.fillText(new Date().toLocaleDateString('pt-BR', {day: 'numeric', month: 'long', year: 'numeric'}), 540, 990);
    x.fillStyle = '#ffffff'; x.font = '700 40px Montserrat, sans-serif'; x.fillText(NOME.app, 540, 1150);
    x.fillStyle = '#c9d6ea'; x.font = '500 30px Montserrat, sans-serif'; x.fillText(NOME.assinatura, 540, 1200);
    const url = c.toDataURL('image/png');
    sheet(`<h3>Seu selo do desafio</h3><p class="small mute">Toque e segure a imagem para salvar e postar.</p><img class="selo" src="${url}" alt="Selo de conclusão do desafio">
      <div class="actions"><a class="btn" href="${url}" download="selo-jornada.png">Baixar imagem</a><button class="btn sec" data-fechar>Fechar</button></div>`);
  };
  img.src = 'icones/icone-512.png';
}


let importPendente = null;
TELAS.importar = () => {
  if (importPendente) {
    const p = importPendente, ds = p.rows.map(r => r.data).sort();
    return `<section class="card"><h3>${esc(p.nome)}</h3><p class="small mute" style="margin-top:4px">${p.rows.length} movimentos de ${pd(ds[0]).toLocaleDateString('pt-BR')} a ${pd(ds[ds.length - 1]).toLocaleDateString('pt-BR')}</p>
      <p class="small" id="tots" style="margin:8px 0 0"></p>
      <label class="row small" style="gap:8px;margin:12px 0"><input type="checkbox" id="cart" ${p.cartao ? 'checked' : ''} style="width:22px;height:22px"> É fatura de cartão (as compras aparecem com valor positivo)</label>
      <label class="f" for="cta">Conta ou cartão</label>${(() => { const tem = S.contas.some(c => c.tipo === (p.cartao ? 'cartao' : 'conta')); return `<select class="i" id="cta">${S.contas.map(c => `<option value="${c.id}" ${(p.cartao ? c.tipo === 'cartao' : c.tipo === 'conta') ? 'selected' : ''}>${esc(c.nome)}</option>`).join('')}<option value="__novo" ${tem ? '' : 'selected'}>+ Criar ${p.cartao ? 'novo cartão' : 'nova conta'}</option><option value="">Sem conta</option></select>
      <div id="novoBox" style="${tem ? 'display:none' : ''}"><label class="f" for="novoNome">Nome ${p.cartao ? 'do cartão' : 'da conta'}</label><input class="i" id="novoNome" value="${esc(p.sugestao || (p.cartao ? 'Cartão' : 'Conta'))}"></div>`; })()}
      ${p.pdf ? `<p class="note" style="margin-top:10px">Lido de um PDF. Confira a lista: desmarque o que não é movimento e toque no valor para trocar entrada por saída.${p.cartao ? ' Numa fatura, tudo entra no mês do vencimento, e a data da compra aparece embaixo de cada item.' : ''}</p><div class="day">Movimentos encontrados</div>` : '<div class="day">Primeiros movimentos</div>'}<ul class="list" id="prev"></ul>
      <div class="actions"><button class="btn" id="imp">Importar ${p.pdf ? p.rows.filter(r => r.marcado).length : p.rows.length} movimentos</button><button class="btn sec" id="canc">Cancelar</button></div></section>`;
  }
  return `<section class="card"><h3>Como baixar o arquivo</h3><ol class="steps" style="margin-top:10px">
    <li>Abra o app ou o site do seu banco ou do cartão.</li><li>Procure por <b>extrato</b> ou <b>fatura</b> e a opção de <b>exportar</b> ou <b>baixar</b>.</li>
    <li>Se puder escolher, prefira <b>OFX</b> ou <b>CSV</b>. O <b>PDF</b> também funciona, e você confere as linhas antes de salvar.</li><li>Volte aqui e escolha o arquivo.</li></ol>
    <label class="btn full" style="margin-top:6px">Escolher arquivo<input type="file" id="arq" accept=".ofx,.csv,.txt,.pdf,text/csv,application/pdf" hidden></label>
    <p class="note" style="margin-top:10px">O arquivo é lido aqui mesmo, no seu aparelho. Nada é enviado para a internet.</p><p class="small mute" style="margin:6px 0 0">Versão ${esc(VERSAO)}</p></section>
  ${S.ultImport && S.tx.some(t => t.imp === S.ultImport.id) ? `<section class="card"><h3>Importou algo errado?</h3><p class="small mute" style="margin-top:4px">Última importação: ${esc(S.ultImport.nome)}, ${S.tx.filter(t => t.imp === S.ultImport.id).length} movimentos.</p><button class="btn sec full" id="desf" style="margin-top:8px">Desfazer a última importação</button></section>` : ''}
  <section class="card"><h3>Quer testar antes?</h3><p class="small mute" style="margin-top:4px">Use um arquivo de exemplo para ver como funciona.</p>
    <div class="actions" style="margin-top:8px"><button class="btn sec" id="ex1">Extrato de exemplo</button><button class="btn sec" id="ex2">Fatura de exemplo</button></div></section>`;
};
LIGAR.importar = el => {
  if (importPendente) {
    const prev = el.querySelector('#prev'), cart = el.querySelector('#cart');
    const P = importPendente;
    const desenha = () => {
      const inv = cart.checked;
      const lista = P.pdf ? P.rows : P.rows.slice(0, 5);
      let te = 0, ts = 0, ti = 0; for (const r of P.rows) { if (P.pdf && !r.marcado) continue; const v = inv ? -r.valor : r.valor; const c = r.cat || categorizar(r.desc, v); if (c === 'transferencias') continue; if (c === 'aportes') { ti -= v; continue; } if (v > 0) te += v; else ts -= v; }
      el.querySelector('#tots').innerHTML = `Entradas <b class="in">${brl(te)}</b> · Saídas <b class="out">${brl(ts)}</b>${ti ? ` · ${ti > 0 ? 'Investido' : 'Resgatado'} <b>${brl(Math.abs(ti))}</b>` : ''} <span class="mute">(sem transferências)</span>`;
      prev.innerHTML = lista.map((r, i) => { const v = inv ? -r.valor : r.valor; return `<li style="cursor:default;${P.pdf && !r.marcado ? 'opacity:.45' : ''}">${P.pdf ? `<input type="checkbox" data-mk="${i}" ${r.marcado ? 'checked' : ''} style="width:22px;height:22px;margin-right:10px;flex:none">` : ''}<div class="d"><b>${esc(r.desc)}</b><span>${pd(r.data).toLocaleDateString('pt-BR')} · ${catOf(r.cat || categorizar(r.desc, v)).n}${r.parcela ? ' · parcela ' + esc(r.parcela) : ''}${r.compra && r.compra !== r.data ? ' · compra em ' + pd(r.compra).toLocaleDateString('pt-BR') : ''}</span></div><div class="a ${v > 0 ? 'in' : ''}" ${P.pdf ? `data-sg="${i}" style="cursor:pointer"` : ''}>${brl(v)}</div></li>`; }).join('');
      if (P.pdf) {
        prev.querySelectorAll('[data-mk]').forEach(c => c.onchange = () => { P.rows[+c.dataset.mk].marcado = c.checked; desenha(); el.querySelector('#imp').textContent = `Importar ${P.rows.filter(r => r.marcado).length} movimentos`; });
        prev.querySelectorAll('[data-sg]').forEach(a => a.onclick = () => { const r = P.rows[+a.dataset.sg]; r.valor = -r.valor; desenha(); });
      }
    };
    cart.onchange = desenha; desenha();
    const cta = el.querySelector('#cta'), nb = el.querySelector('#novoBox');
    cta.onchange = () => { nb.style.display = cta.value === '__novo' ? '' : 'none'; };
    el.querySelector('#canc').onclick = () => { importPendente = null; render(); };
    el.querySelector('#imp').onclick = () => {
      let conta = el.querySelector('#cta').value;
      if (conta === '__novo') { const c = {id: uid(), nome: el.querySelector('#novoNome').value.trim() || (cart.checked ? 'Cartão' : 'Conta'), tipo: cart.checked ? 'cartao' : 'conta'}; S.contas.push(c); conta = c.id; }
      const impId = uid(); const inv = cart.checked, vistos = new Set(S.tx.map(t => t.h).filter(Boolean)), cont = {};
      let n = 0, rep = 0;
      for (const r of importPendente.rows) {
        if (importPendente.pdf && !r.marcado) continue;
        const v = inv ? -r.valor : r.valor, base = `${r.data}|${v.toFixed(2)}|${norm(r.desc)}`;
        cont[base] = (cont[base] || 0) + 1; const h = base + '|' + cont[base];
        if (vistos.has(h)) { rep++; continue; }
        S.tx.push({id: uid(), data: r.data, desc: r.desc, valor: v, cat: r.cat || categorizar(r.desc, v), k: chave(r.desc), conta, origem: 'arquivo', h, imp: impId}); n++;
      }
      const ult = importPendente.rows.map(r => r.data).sort().pop();
      S.ultImport = {id: impId, nome: importPendente.nome, n};
      importPendente = null; const nb = baixaAutomatica(ym(ult)); if (ym(ult) !== ym(hoje())) baixaAutomatica(ym(hoje())); salvar(); V.mes = ym(ult); if (nb) setTimeout(() => toast(`${nb} conta(s) marcada(s) como paga(s) pelo extrato`), 1600);
      ir('movimentos'); toast(`${n} movimentos importados${rep ? `, ${rep} já existiam` : ''}`);
    };
    return;
  }
  const abrir = (nome, texto) => {
    const r = ler(nome, texto);
    if (!r.rows.length) { toast('Não encontrei movimentos neste arquivo. Confira se é OFX ou CSV.'); return; }
    importPendente = {nome, rows: r.rows, cartao: r.cartao, sugestao: sugerirNomeConta(nome + ' ' + String(texto).slice(0, 3000), r.cartao)}; render();
  };
  if (window.__MON_TEST) window.__MON_TEST.abrirLinhas = (linhas, nome) => { const r = lerExtratoPDF(linhas, nome); importPendente = {nome, rows: r.rows, cartao: r.cartao, pdf: true, sugestao: sugerirNomeConta(nome + ' ' + linhas.slice(0, 40).join(' '), r.cartao)}; render(); };
  const abrirPDF = async f => {
    toast('Lendo o PDF...');
    let linhas;
    try { linhas = await pdfLinhas(f, 30); } catch (e) { toast('Não consegui abrir este PDF.'); return; }
    if (!linhas) return;
    if (!linhas.length) { toast('Este PDF parece ser uma imagem, sem texto. Tente baixar o extrato em OFX, CSV ou outro PDF.'); return; }
    const r = lerExtratoPDF(linhas, f.name);
    if (!r.rows.length) { toast('Não encontrei movimentos neste PDF. Se puder, baixe o extrato em OFX ou CSV.'); return; }
    importPendente = {nome: f.name, rows: r.rows, cartao: r.cartao, pdf: true, sugestao: sugerirNomeConta(f.name + ' ' + linhas.slice(0, 40).join(' '), r.cartao)}; render();
  };
  el.querySelector('#arq').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; if (/\.pdf$/i.test(f.name) || f.type === 'application/pdf') { abrirPDF(f); return; } const rd = new FileReader(); rd.onload = () => abrir(f.name, rd.result); rd.readAsText(f, /\.ofx$/i.test(f.name) ? 'windows-1252' : 'utf-8'); };
  const df = el.querySelector('#desf'); if (df) df.onclick = () => { if (!df.dataset.c) { df.dataset.c = 1; df.textContent = 'Toque de novo para apagar esses movimentos'; return; } const id = S.ultImport.id, n0 = S.tx.length; S.tx = S.tx.filter(t => t.imp !== id); S.ultImport = null; salvar(); render(); toast(`${n0 - S.tx.length} movimentos apagados`); };
  el.querySelector('#ex1').onclick = () => abrir('extrato-exemplo.csv', exemploExtrato());
  el.querySelector('#ex2').onclick = () => abrir('fatura-exemplo.csv', exemploFatura());
};

TELAS.contasbanco = () => `<section class="card">${S.contas.length ? `<ul class="list">${S.contas.map(c => `<li data-c="${c.id}"><div class="d"><b>${esc(c.nome)}</b><span>${c.tipo === 'cartao' ? 'Cartão de crédito' + (c.vence ? ' · vence dia ' + c.vence : '') : 'Conta'} · ${S.tx.filter(t => t.conta === c.id).length} movimentos</span></div><span class="mute">›</span></li>`).join('')}</ul>` : '<div class="empty">Nenhuma conta ainda.</div>'}
  <button class="btn full" id="add" style="margin-top:10px">Adicionar conta ou cartão</button></section>`;
LIGAR.contasbanco = el => {
  const ed = c => {
    const nv = !c; c = c || {id: uid(), nome: '', tipo: 'conta'}; let tp = c.tipo;
    sheet(`<h3>${nv ? 'Nova conta ou cartão' : 'Editar'}</h3><div class="seg"><button data-t="conta" class="${tp === 'conta' ? 'on' : ''}">Conta</button><button data-t="cartao" class="${tp === 'cartao' ? 'on' : ''}">Cartão</button></div>
      <label class="f" for="nm">Nome</label><input class="i" id="nm" value="${esc(c.nome)}" placeholder="Ex.: Conta Inter, Cartão Nubank">
      <div class="grid2" id="dias" style="${tp === 'cartao' ? '' : 'display:none'}"><div><label class="f" for="fe">Dia de fechamento</label><input class="i" id="fe" type="number" min="1" max="31" value="${c.fecha || ''}"></div><div><label class="f" for="ve">Dia de vencimento</label><input class="i" id="ve" type="number" min="1" max="31" value="${c.vence || ''}"></div></div>
      <div class="actions"><button class="btn" id="sv">Salvar</button>${nv ? '' : '<button class="btn danger" id="del">Excluir</button>'}</div>`, s => {
      s.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { tp = b.dataset.t; s.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b)); s.querySelector('#dias').style.display = tp === 'cartao' ? '' : 'none'; });
      s.querySelector('#sv').onclick = () => { c.nome = s.querySelector('#nm').value.trim() || (tp === 'cartao' ? 'Cartão' : 'Conta'); c.tipo = tp;
        if (tp === 'cartao') { const fe = Number(s.querySelector('#fe').value), ve = Number(s.querySelector('#ve').value); c.fecha = fe >= 1 && fe <= 31 ? fe : ''; c.vence = ve >= 1 && ve <= 31 ? ve : ''; }
        if (nv) S.contas.push(c); salvar(); fechar(); render(); };
      const d = s.querySelector('#del'); if (d) d.onclick = () => { if (d.dataset.c) { S.contas = S.contas.filter(x => x.id !== c.id); salvar(); fechar(); render(); } else { d.dataset.c = 1; d.textContent = 'Toque de novo para excluir'; } };
    });
  };
  el.querySelector('#add').onclick = () => ed();
  el.querySelectorAll('[data-c]').forEach(li => li.onclick = () => ed(S.contas.find(c => c.id === li.dataset.c)));
};


TELAS.sonhos = () => `${S.sonhos.map(s => { const p = Math.min(100, s.guardado / s.alvo * 100), falta = Math.max(0, s.alvo - s.guardado);
  const meses = s.prazo ? Math.max(1, (Number(s.prazo.slice(0, 4)) - new Date().getFullYear()) * 12 + Number(s.prazo.slice(5, 7)) - (new Date().getMonth() + 1)) : 0;
  return `<section class="card"><div class="row sp"><h3>${esc(s.nome)}</h3><button class="link" data-ed="${s.id}">Editar</button></div>
    <div class="row sp" style="margin-top:8px"><span class="v">${brl(s.guardado)}</span><span class="small mute">de ${brl(s.alvo)}</span></div>
    <div class="prog" style="margin-top:8px"><i style="width:${p}%"></i></div>
    <p class="small" style="margin-top:10px">${falta ? `Faltam <b>${brl(falta)}</b>${meses ? `. Guardando <b>${brl(falta / meses)}</b> por mês, você chega lá em ${mesNome(s.prazo)}.` : '.'}` : '<b>Sonho alcançado!</b>'}</p>
    <button class="btn full" data-gd="${s.id}">Guardar um valor</button></section>`; }).join('') || '<div class="empty">Você ainda não criou nenhum sonho.</div>'}
  <button class="btn dark full" id="add">Criar um sonho</button>`;
LIGAR.sonhos = el => {
  const ed = s => {
    const nv = !s; s = s || {id: uid(), nome: '', alvo: 0, guardado: 0, prazo: ''};
    sheet(`<h3>${nv ? 'Novo sonho' : 'Editar sonho'}</h3><label class="f" for="nm">Nome</label><input class="i" id="nm" value="${esc(s.nome)}" placeholder="Ex.: Viagem em família, Reserva de emergência">
      <label class="f" for="al">Quanto custa</label><input class="i" id="al" inputmode="decimal" value="${s.alvo ? s.alvo.toFixed(2).replace('.', ',') : ''}">
      <label class="f" for="gd">Quanto você já tem guardado</label><input class="i" id="gd" inputmode="decimal" value="${s.guardado ? s.guardado.toFixed(2).replace('.', ',') : ''}">
      <label class="f" for="pz">Prazo</label><input class="i" id="pz" type="month" value="${s.prazo}">
      <div class="actions"><button class="btn" id="sv">Salvar</button>${nv ? '' : '<button class="btn danger" id="del">Excluir</button>'}</div>`, x => {
      x.querySelector('#sv').onclick = () => { const al = valorBR(x.querySelector('#al').value); if (!(al > 0)) { toast('Digite quanto custa'); return; }
        Object.assign(s, {nome: x.querySelector('#nm').value.trim() || 'Meu sonho', alvo: al, guardado: valorBR(x.querySelector('#gd').value) || 0, prazo: x.querySelector('#pz').value});
        if (nv) S.sonhos.push(s); salvar(); fechar(); render(); };
      const d = x.querySelector('#del'); if (d) d.onclick = () => { if (d.dataset.c) { S.sonhos = S.sonhos.filter(y => y.id !== s.id); salvar(); fechar(); render(); } else { d.dataset.c = 1; d.textContent = 'Toque de novo para excluir'; } };
    });
  };
  el.querySelector('#add').onclick = () => ed();
  el.querySelectorAll('[data-ed]').forEach(b => b.onclick = () => ed(S.sonhos.find(s => s.id === b.dataset.ed)));
  el.querySelectorAll('[data-gd]').forEach(b => b.onclick = () => { const s = S.sonhos.find(y => y.id === b.dataset.gd);
    sheet(`<h3>Guardar em ${esc(s.nome)}</h3><label class="f" for="vl">Valor</label><input class="i" id="vl" inputmode="decimal" placeholder="0,00"><div class="actions"><button class="btn" id="ok">Guardar</button></div>`, x => {
      setTimeout(() => x.querySelector('#vl').focus(), 50);
      x.querySelector('#ok').onclick = () => { const v = valorBR(x.querySelector('#vl').value); if (!(v > 0)) return; s.guardado += v; salvar(); fechar(); render(); toast('Mais perto do seu sonho'); };
    }); });
};


TELAS.regras = () => `<section class="card"><p class="small mute">Quando você corrige uma categoria e marca para usar sempre, o app guarda a regra aqui.</p>
  ${S.regras.length ? `<ul class="list">${S.regras.map((r, i) => `<li style="cursor:default"><div class="d"><b>${esc(r.m)}</b><span>${catOf(r.c).n}</span></div><button class="link" data-rm="${i}">Remover</button></li>`).join('')}</ul>` : '<div class="empty">Nenhuma regra ainda.</div>'}</section>`;
LIGAR.regras = el => el.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { S.regras.splice(Number(b.dataset.rm), 1); salvar(); render(); });

TELAS.backup = () => `<section class="card"><h3>Fazer a cópia</h3><p class="small mute" style="margin-top:4px">Gera um arquivo com todos os seus dados. Guarde no seu e-mail ou na sua nuvem.</p>
  <div class="actions"><button class="btn" id="bx">Baixar arquivo</button><button class="btn sec" id="cp">Copiar dados</button></div></section>
  <section class="card"><h3>Restaurar uma cópia</h3><p class="small mute" style="margin-top:4px">Use para levar seus dados para outro aparelho. Os dados atuais deste aparelho serão substituídos.</p>
  <label class="btn sec full" style="margin-top:10px">Escolher arquivo da cópia<input type="file" id="rf" accept=".json,application/json,.txt" hidden></label>
  <label class="f" for="rt">Ou cole aqui os dados copiados</label><textarea class="i" id="rt"></textarea>
  <div class="actions"><button class="btn dark" id="rs">Restaurar</button></div></section>`;
LIGAR.backup = el => {
  const dados = () => JSON.stringify(Object.assign({}, S, {app: 'pfin', exportado: new Date().toISOString()}));
  el.querySelector('#bx').onclick = () => {
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([dados()], {type: 'application/json'})); a.download = `copia-financas-${hoje()}.json`; document.body.appendChild(a); a.click(); a.remove(); toast('Cópia gerada'); }
    catch (e) { toast('Não foi possível baixar. Use Copiar dados.'); }
  };
  el.querySelector('#cp').onclick = async () => { try { await navigator.clipboard.writeText(dados()); toast('Dados copiados. Cole num e-mail para você.'); } catch (e) { el.querySelector('#rt').value = dados(); toast('Selecione o texto abaixo e copie'); } };
  const restaurar = txt => { try { const d = JSON.parse(txt); if (!d || !Array.isArray(d.tx)) throw 0; delete d.app; delete d.exportado; S = migrar(d); salvar(); toast('Dados restaurados'); ir('painel'); } catch (e) { toast('Esse arquivo não é uma cópia válida'); } };
  el.querySelector('#rf').onchange = e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => restaurar(r.result); r.readAsText(f); };
  el.querySelector('#rs').onclick = () => restaurar(el.querySelector('#rt').value);
};

let pedidoInstalar = null;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); pedidoInstalar = e; });
TELAS.instalar = () => `<section class="card"><h3>iPhone</h3><ol class="steps" style="margin-top:8px"><li>Abra o link do app no <b>Safari</b>.</li><li>Toque no botão <b>Compartilhar</b>, o quadrado com a seta para cima.</li><li>Toque em <b>Adicionar à Tela de Início</b> e depois em <b>Adicionar</b>.</li></ol></section>
  <section class="card"><h3>Android</h3><ol class="steps" style="margin-top:8px"><li>Abra o link do app no <b>Chrome</b>.</li><li>Toque nos <b>três pontos</b> no canto de cima.</li><li>Toque em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</li></ol>
  ${pedidoInstalar ? '<button class="btn full" id="ins">Instalar agora</button>' : ''}</section>
  <section class="card"><h3>Computador</h3><p class="small" style="margin-top:6px">No Chrome ou no Edge, clique no ícone de instalar que aparece na barra de endereço.</p></section>`;
LIGAR.instalar = el => el.querySelector('#ins')?.addEventListener('click', async () => { pedidoInstalar.prompt(); pedidoInstalar = null; render(); });

TELAS.manual = () => `<section class="card"><ol class="steps">${MANUAL.map(([t, x]) => `<li><b>${esc(t)}.</b> ${esc(x)}</li>`).join('')}</ol></section>`;
TELAS.faq = () => `<section class="card" style="padding-top:4px">${FAQ.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</section>`;
TELAS.guia = () => `<section class="card"><p>Quem paga uma cobrança indevida tem direito a receber de volta. Pelo Código de Defesa do Consumidor (art. 42, parágrafo único), a devolução é em dobro do que foi pago a mais, com correção e juros, salvo engano justificável de quem cobrou.</p>
  <ol class="steps" style="margin-top:10px">${GUIA.map(([t, x]) => `<li><b>${esc(t)}.</b> ${esc(x)}</li>`).join('')}</ol>
  <p class="note">Este guia é informativo e não substitui a orientação de um advogado no seu caso.</p></section>`;

TELAS.ajustes = () => `${L.ok ? `<section class="card"><h3>Sua licença</h3><p class="small" style="margin:6px 0 0">Licença de <b>${esc(L.nome || L.email)}</b>${L.nome ? ' · ' + esc(L.email) : ''}</p>
  <p class="small mute" style="margin:4px 0 0">Vale para ${LICENCA.aparelhos} aparelhos. Para trocar de celular, desative aqui antes ou fale com o suporte.</p>
  <div class="actions"><button class="btn sec" id="dsv">Desativar neste aparelho</button></div></section>` : ''}
  <section class="card"><label class="f" for="nm">Seu nome</label><input class="i" id="nm" value="${esc(S.nome)}">
  <div class="actions"><button class="btn" id="sv">Salvar</button></div></section>
  ${LICENCA.url && !S.demo ? '' : `<section class="card"><h3>Modo de revisão</h3><label class="row small" style="gap:8px;margin-top:10px"><input type="checkbox" id="lib" ${S.liberarTudo ? 'checked' : ''} style="width:22px;height:22px"> Liberar todos os dias do desafio</label>
  <div class="actions"><button class="btn sec" id="ex">Carregar dados de exemplo</button></div></section>`}
  <section class="card"><h3>Apagar tudo</h3><p class="small mute" style="margin-top:4px">Apaga todos os dados deste aparelho. Faça a cópia de segurança antes.</p>
  <div class="actions"><button class="btn danger" id="del">Apagar todos os dados</button></div></section>
  <p class="small mute" style="text-align:center;margin:14px 0 4px">Versão ${esc(typeof VERSAO !== 'undefined' ? VERSAO : '')}</p>`;
LIGAR.ajustes = el => {
  el.querySelector('#sv').onclick = () => { S.nome = el.querySelector('#nm').value.trim(); salvar(); toast('Salvo'); };
  const dsv = el.querySelector('#dsv');
  if (dsv) dsv.onclick = async () => {
    if (!dsv.dataset.c) { dsv.dataset.c = 1; dsv.textContent = 'Toque de novo para desativar'; return; }
    if (LICENCA.url) { try { await chamarLicenca({acao: 'liberar', email: L.email, cpf: L.cpf}); } catch (e) { toast('Sem conexão. Tente com internet.'); return; } }
    L = {}; salvarL(); S.ativo = false; salvar(); render();
  };
  el.querySelector('#lib') && (el.querySelector('#lib').onchange = e => { S.liberarTudo = e.target.checked; salvar(); toast(S.liberarTudo ? 'Todos os dias liberados' : 'Desafio no ritmo normal'); });
  el.querySelector('#ex') && (el.querySelector('#ex').onclick = () => { carregarExemplo(); ir('painel'); toast('Dados de exemplo carregados'); });
  const d = el.querySelector('#del');
  d.onclick = () => { if (d.dataset.c) { S = novo(); salvar(); importPendente = null; render(); } else { d.dataset.c = 1; d.textContent = 'Toque de novo para apagar tudo'; } };
};


/* ---------- Dados de exemplo ---------- */
function rnd(seed) { let s = seed; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
function exemploExtrato() {
  const r = rnd(7), h = hoje(), L = ['Data;Descrição;Valor;Saldo'];
  const [y, m] = h.split('-').map(Number);
  const d = (dia, k = 0) => { const dt = new Date(y, m - 1 - k, Math.min(dia, 28)); return pad(dt.getDate()) + '/' + pad(dt.getMonth() + 1) + '/' + dt.getFullYear(); };
  const f = v => v.toFixed(2).replace('.', ',');
  for (const k of [1, 0]) {
    L.push(`${d(5, k)};SALARIO EMPRESA LTDA;${f(8500)};`, `${d(6, k)};PIX ENVIADO ALUGUEL APTO;-${f(2200)};`, `${d(10, k)};DEB AUT NEOENERGIA;-${f(230 + r() * 80)};`,
      `${d(12, k)};TARIFA PACOTE SERVICOS;-39,90;`, `${d(15, k)};VIVO FIBRA;-119,90;`, `${d(18, k)};PIX RECEBIDO CLIENTE;${f(1200)};`, `${d(20, k)};COMPRA CARTAO DEBITO NORDESTAO;-${f(300 + r() * 200)};`,
      `${d(22, k)};PAGAMENTO DE FATURA CARTAO;-${f(2800)};`, `${d(25, k)};SAQUE 24H;-200,00;`);
  }
  return L.join('\n');
}
function exemploFatura() {
  const r = rnd(11), h = hoje(), L = ['date,title,amount'];
  const [y, m] = h.split('-').map(Number);
  const d = (dia, k = 0) => iso(new Date(y, m - 1 - k, Math.min(dia, 28)));
  for (const k of [1, 0]) {
    L.push(`${d(2, k)},Netflix.com,44.90`, `${d(3, k)},Spotify,21.90`, `${d(4, k)},Amazon Prime Br,19.90`, `${d(9, k)},Disney Plus,43.90`,
      `${d(7, k)},Ifood *Restaurante,${(60 + r() * 40).toFixed(2)}`, `${d(14, k)},Uber *Trip,${(18 + r() * 20).toFixed(2)}`, `${d(16, k)},Posto Shell,${(180 + r() * 60).toFixed(2)}`,
      `${d(19, k)},Pague Menos,${(40 + r() * 60).toFixed(2)}`, `${d(21, k)},Academia Body Fit,149.90`);
  }
  L.push(`${d(22, 0)},Academia Body Fit,149.90`, `${d(23, 0)},IOF Compra Internacional,6.38`);
  return L.join('\n');
}
function carregarExemplo() {
  const ini = addDays(hoje(), -4), k0 = ym(hoje());
  S = Object.assign(novo(), {ativo: true, demo: true, nome: '', liberarTudo: false});
  S.contas = [{id: 'c1', nome: 'Conta corrente', tipo: 'conta'}, {id: 'c2', nome: 'Cartão de crédito', tipo: 'cartao', fecha: 3, vence: 10}];
  const r = rnd(3), [y, m] = hoje().split('-').map(Number), hd = Number(hoje().slice(8));
  const add = (k, dia, desc, valor, conta, extra) => { const dt = new Date(y, m - 1 - k, dia); if (k === 0 && dia > hd) return;
    S.tx.push({id: uid(), data: iso(dt), desc, valor, cat: categorizar(desc, valor), k: chave(desc), conta, origem: 'arquivo', h: uid(), extra: !!extra}); };
  for (const k of [5, 4, 3, 2, 1, 0]) {
    add(k, 5, 'SALARIO EMPRESA LTDA', 8500, 'c1'); add(k, 18, 'PIX RECEBIDO CLIENTE', 700 + Math.round(r() * 900), 'c1');
    add(k, 6, 'PIX ENVIADO ALUGUEL APTO', -2200, 'c1'); add(k, 10, 'DEB AUT NEOENERGIA', -Math.round(220 + r() * 90), 'c1'); add(k, 11, 'CAERN AGUA', -Math.round(80 + r() * 30), 'c1');
    add(k, 15, 'VIVO FIBRA', -119.9, 'c1'); add(k, 12, 'TARIFA PACOTE SERVICOS', -39.9, 'c1'); add(k, 2, 'NETFLIX.COM', -44.9, 'c2'); add(k, 3, 'SPOTIFY', -21.9, 'c2');
    add(k, 4, 'AMAZON PRIME BR', -19.9, 'c2'); add(k, 9, 'DISNEY PLUS', -43.9, 'c2'); add(k, 21, 'ACADEMIA BODY FIT', -149.9, 'c2'); add(k, 13, 'COLEGIO MENSALIDADE', -980, 'c1');
    for (let i = 0; i < 6; i++) add(k, 1 + Math.floor(r() * 27), 'IFOOD *RESTAURANTE', -Math.round(45 + r() * 50), 'c2');
    for (let i = 0; i < 7; i++) add(k, 1 + Math.floor(r() * 27), 'UBER *TRIP', -Math.round(15 + r() * 25), 'c2');
    for (let i = 0; i < 4; i++) add(k, 1 + Math.floor(r() * 27), 'NORDESTAO SUPERMERCADO', -Math.round(180 + r() * 220), 'c2');
    add(k, 8, 'POSTO SHELL', -Math.round(200 + r() * 60), 'c2'); add(k, 17, 'PAGUE MENOS FARMACIA', -Math.round(60 + r() * 90), 'c2');
    add(k, 24, 'SHOPEE', -Math.round(70 + r() * 130), 'c2'); add(k, 26, 'CINEPOLIS', -[97, 64, 82, 58, 91, 76][k], 'c2');
    add(k, 1, 'ANUIDADE CARTAO', -32, 'c2');
    add(k, 5, 'APLICACAO CDB RESERVA', -600, 'c1'); add(k, 8, 'CONSORCIO IMOVEL PARCELA', -480, 'c1'); add(k, 10, 'CONSTRUTORA PARCELA APTO', -1150, 'c1');
    add(k, 20, 'FINANCIAMENTO VEICULO', -1290, 'c1'); add(k, 25, 'EMPRESTIMO PESSOAL PARCELA', -690, 'c1');
  }
  add(4, 14, 'LATAM LINHAS AEREAS', -1870, 'c2', true); add(2, 9, 'CONSERTO CARRO OFICINA', -1240, 'c1', true); add(1, 20, 'MAGAZINE PRESENTES', -890, 'c2', true);
  add(0, 3, 'NETFLIX.COM', -44.9, 'c2'); add(1, 22, 'ACADEMIA BODY FIT', -149.9, 'c2');
  S.sonhos = [{id: 's1', nome: 'Viagem em família', alvo: 15000, guardado: 4200, prazo: addMes(k0, 8)},
    {id: 's2', nome: 'Reserva de emergência', alvo: 30000, guardado: 9500, prazo: addMes(k0, 12)}];
  S.fixos = [{id: 'f0', nome: 'Salário', tipo: 'receita', valor: 8500, dia: 5, cat: 'receitas', inicio: '', fim: '', ativo: true, pagos: []},
    {id: 'f6', nome: 'Consultorias', tipo: 'receita', valor: 1500, variavel: true, dia: 20, cat: 'receitas', inicio: '', fim: '', ativo: true, pagos: []},
    {id: 'f1', nome: 'Aluguel', tipo: 'despesa', valor: 2200, dia: 6, cat: 'moradia', forma: 'boleto', inicio: '', fim: '', ativo: true, pagos: []},
    {id: 'f2', nome: 'Energia', tipo: 'despesa', valor: 260, variavel: true, dia: 10, cat: 'moradia', forma: 'debito', inicio: '', fim: '', ativo: true, pagos: []},
    {id: 'f3', nome: 'Escola', tipo: 'despesa', valor: 980, dia: 13, cat: 'educacao', forma: 'boleto', inicio: '', fim: addMes(k0, 11), ativo: true, pagos: []},
    {id: 'f4', nome: 'Internet', tipo: 'despesa', valor: 119.9, dia: 15, cat: 'telefone', forma: 'cartao', cartao: 'c2', inicio: '', fim: '', ativo: true, pagos: []},
    {id: 'f5', nome: 'Plano de saúde', tipo: 'despesa', valor: 640, dia: 28, cat: 'saude', forma: 'debito', inicio: '', fim: '', ativo: true, pagos: []}];
  for (const c of S.fixos) if (c.dia < hd && c.id !== 'f5') c.pagos.push(k0);
  S.limites = {alimentacao: 400, transporte: 600, lazer: 300};
  S.metaCartoes = 3500;
  S.patrimonio.itens = [{id: 'i4', nome: 'Terreno', classe: 'bem'}, {id: 'i5', nome: 'Carro', classe: 'bem'}];
  for (const k of [5, 4, 3, 2, 1, 0]) {
    const i = 5 - k;
    S.patrimonio.saldos[addMes(k0, -k)] = {i4: 95000, i5: 68000 - i * 700};
  }
  const hi = (ini, passo) => { const h = {}; for (const k of [5, 4, 3, 2, 1, 0]) h[addMes(k0, -k)] = Math.round(ini + (5 - k) * passo); return h; };
  const mk = (o, h0, p0, hp0, pp0) => Object.assign({instituicao: '', restantes: 0, aPagar: 0, vencimento: '', liquidez: 'Diária', rentab: '', aportes: [], criado: addMes(k0, -5)}, o,
    {hist: hi(h0, p0), histPagar: hp0 != null ? hi(hp0, pp0) : {}});
  S.investimentos = [
    mk({id: 'v1', nome: 'Reserva no CDB', tipo: 'rendafixa', instituicao: 'Banco', aplicado: 9000, saldo: 9680, aporte: 600, liquidez: 'Diária', rentab: '100% do CDI'}, 6500, 636),
    mk({id: 'v2', nome: 'LCI', tipo: 'rendafixa', instituicao: 'Banco', aplicado: 15000, saldo: 16240, aporte: 0, vencimento: addDays(hoje(), 62), liquidez: 'No vencimento', rentab: '92% do CDI'}, 15400, 168),
    mk({id: 'v3', nome: 'Tesouro IPCA+ 2035', tipo: 'rendafixa', instituicao: 'Corretora', aplicado: 8000, saldo: 8710, aporte: 0, vencimento: '2035-05-15', liquidez: 'Diária', rentab: 'IPCA + 6%'}, 8300, 82),
    mk({id: 'v4', nome: 'Previdência VGBL', tipo: 'previdencia', instituicao: 'Seguradora', aplicado: 13500, saldo: 14900, aporte: 0, liquidez: 'Ao fim do plano'}, 14000, 180),
    mk({id: 'v5', nome: 'Consórcio de imóvel', tipo: 'consorcio', instituicao: 'Administradora', aplicado: 11520, saldo: 11520, aporte: 480, restantes: 156, aPagar: 74880, liquidez: 'Ao ser contemplado'}, 9120, 480, 77280, -480),
    mk({id: 'v6', nome: 'Título de capitalização', tipo: 'capitalizacao', instituicao: 'Banco', aplicado: 2400, saldo: 2160, aporte: 100, restantes: 36, aPagar: 3600, vencimento: addMes(k0, 36) + '-10', liquidez: 'Ao fim do plano'}, 1660, 100, 4100, -100),
    mk({id: 'v7', nome: 'Apartamento na planta', tipo: 'imovel', instituicao: 'Construtora', aplicado: 41400, saldo: 385000, aporte: 1150, restantes: 30, aPagar: 298600, vencimento: addMes(k0, 30) + '-10', liquidez: 'Na venda'}, 380000, 1000, 304350, -1150)];
  S.investimentos.forEach(x => { x.hist[k0] = x.saldo; if (Object.keys(x.histPagar).length) x.histPagar[k0] = x.aPagar; if (x.aporte && hd >= 10) x.aportes.push(k0); });
  const hist = (ini, passo) => { const h = {}; for (const k of [5, 4, 3, 2, 1, 0]) h[addMes(k0, -k)] = Math.round((ini - (5 - k) * passo) * 100) / 100; return h; };
  S.dividas = [
    {id: 'd1', nome: 'Financiamento do carro', credor: 'Banco', tipo: 'Financiamento', saldo: 24100, parcela: 1290, restantes: 22, juros: 1.49, dia: 20, hist: hist(29600, 1100), pagos: hd >= 20 ? [k0] : [], criado: addMes(k0, -5)},
    {id: 'd2', nome: 'Empréstimo pessoal', credor: 'Financeira', tipo: 'Empréstimo', saldo: 6150, parcela: 690, restantes: 11, juros: 3.2, dia: 25, hist: hist(8900, 550), pagos: hd >= 25 ? [k0] : [], criado: addMes(k0, -5)},
    {id: 'd3', nome: 'Celular parcelado', credor: 'Loja', tipo: 'Compra parcelada', saldo: 1068, parcela: 267, restantes: 4, juros: 0, dia: 12, hist: hist(2670, 267), pagos: [], criado: addMes(k0, -5)}];
  for (const d of S.dividas) d.hist[k0] = d.saldo;
  S.score = [612, 625, 640, 652, 671, 688].map((v, i) => ({id: 'sc' + i, valor: v, data: addMes(k0, i - 5) + '-10', fonte: 'Serasa'}));
  S.milhas = {dolar: 5.5, programas: [
    {id: 'm1', nome: 'Livelo', saldo: 48200, milheiro: 30, venc: [{qtd: 6500, data: addDays(hoje(), 75)}], atualizado: hoje()},
    {id: 'm2', nome: 'Smiles', saldo: 22500, milheiro: 18, venc: [{qtd: 8000, data: addDays(hoje(), 25)}], atualizado: hoje()},
    {id: 'm3', nome: 'LATAM Pass', saldo: 9800, milheiro: 25, venc: [], atualizado: hoje()}]};
  S.contas[1].programa = 'm1'; S.contas[1].ppd = 2.2;
  S.acoes = [{id: 'a1', titulo: 'Cancelar o Disney Plus', detalhe: 'Ninguém assiste há meses', area: 'Assinaturas', impacto: 43.9, prazo: addDays(hoje(), 3), status: 'Pendente'},
    {id: 'a2', titulo: 'Trocar o pacote de tarifas do banco', detalhe: 'Pedir pacote gratuito ou conta digital', area: 'Tarifas', impacto: 39.9, prazo: addDays(hoje(), 10), status: 'Em andamento'},
    {id: 'a3', titulo: 'Limitar delivery a duas vezes por semana', detalhe: '', area: 'Alimentação', impacto: 180, prazo: '', status: 'Pendente'},
    {id: 'a4', titulo: 'Contestar academia cobrada em dobro', detalhe: 'Pedir estorno da segunda cobrança', area: 'Cartões', impacto: 0, prazo: addDays(hoje(), 2), status: 'Feito'}];
  S.jornada = {inicio: ini, feitas: {1: ini, 2: addDays(ini, 1), 3: addDays(ini, 2), 4: addDays(ini, 3)}, notas: {}};
  V.mes = k0; mesPat = null;
  salvar();
}

/* ---------- Início ---------- */
if ('serviceWorker' in navigator && window.top === window) { try { navigator.serviceWorker.register('sw.js', {updateViaCache: 'none'}).then(r => r.update()).catch(() => {}); } catch (e) {} }
// Confere se há versão nova no site e atualiza sozinho (limpa o cache do app e recarrega uma vez)
(async () => {
  try {
    if (!/^https?:/.test(location.protocol)) return;
    const v = (await (await fetch('versao.txt?' + Date.now(), {cache: 'no-store'})).text()).trim();
    if (!v || v === VERSAO || v.length > 40) return;
    const chave = 'mon.atualizou.' + v;
    if (sessionStorage.getItem(chave)) return;
    sessionStorage.setItem(chave, '1');
    if (window.caches) { const ks = await caches.keys(); await Promise.all(ks.map(k => caches.delete(k))); }
    if (navigator.serviceWorker) { const rs = await navigator.serviceWorker.getRegistrations(); await Promise.all(rs.map(r => r.update().catch(() => {}))); }
    location.replace(location.pathname + '?atualizado=' + encodeURIComponent(v));
  } catch (e) {}
})();
render();
conferirLicenca();
}
