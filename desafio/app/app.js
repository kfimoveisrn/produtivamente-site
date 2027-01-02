/* Desafio 21 Dias: acompanhamento interativo da Produtivamente.
   As respostas ficam só no aparelho (localStorage). Só a licença (e-mail, CPF e aparelho) é conferida pela internet. */
{
const KEY = 'd21.v1', LKEY = 'd21.lic', DKEY = 'd21.dev';
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
const br = s => esc(s).replace(/\n/g, '<br>');
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const pad = n => String(n).padStart(2, '0');
const iso = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const hoje = () => iso(new Date());
const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d || 1); };
const addDays = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return iso(d); };
const diffDays = (a, b) => Math.round((pd(b) - pd(a)) / 864e5);
const num = v => { const x = Number(String(v ?? '').replace(',', '.')); return Number.isFinite(x) ? x : 0; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const capNome = s => String(s || '').trim().split(' ')[0].replace(/^./, c => c.toUpperCase());
const dataLonga = s => pd(s).toLocaleDateString('pt-BR', {weekday: 'long', day: 'numeric', month: 'long'});
const dataCurta = s => pd(s).toLocaleDateString('pt-BR', {day: 'numeric', month: 'short'}).replace('.', '');
const faseDe = n => FASES.find(f => n >= f.de && n <= f.ate);
const DIA = n => DIAS[n - 1];

/* ---------- Ícones ---------- */
const IC = {
  livro: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>',
  inter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c2.5 3 2.5 6 0 9-2.5-3-2.5-6 0-9z"/><path d="M5 14c3 0 5.5 1.5 7 4 1.5-2.5 4-4 7-4"/><path d="M4 20h16"/></svg>',
  ativ: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="14" cy="4.5" r="1.8"/><path d="M10 21l2-6 3 2v4M8 12l3-3 3 2 3 1M11 9l-2 5"/></svg>',
  sono: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/></svg>',
  rel: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.8 5.6a5 5 0 0 0-7.1 0L12 7.3l-1.7-1.7a5 5 0 0 0-7.1 7.1L12 21.5l8.8-8.8a5 5 0 0 0 0-7.1z"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>'
};
const HAB = [
  {k: 'le', n: 'Leitura', ic: 'livro', un: 'páginas', meta: m => m.leitura},
  {k: 'in', n: 'Interioridade', ic: 'inter', un: 'min', meta: m => m.inter},
  {k: 'at', n: 'Atividade física', ic: 'ativ', un: 'min', meta: m => m.ativ},
  {k: 'so', n: 'Sono', ic: 'sono', un: '', meta: m => 1}
];
const RELS = [['am', 'Gesto no relacionamento'], ['fa', 'Presença com a família'], ['so', 'Contato com amigos']];

/* ---------- Estado ---------- */
const novo = () => ({v: 1, ativo: false, demo: false, nome: '', inicio: null, tema: 'auto', liberarTudo: false, f: {}, done: {}, h: {}, comp: {}});
let L = (() => { try { return JSON.parse(localStorage.getItem(LKEY)) || {}; } catch (e) { return {}; } })();
function salvarL() { try { localStorage.setItem(LKEY, JSON.stringify(L)); } catch (e) {} }
let mem = null;
function carregar() { try { const s = localStorage.getItem(KEY); return s ? JSON.parse(s) : null; } catch (e) { return mem; } }
let S = Object.assign(novo(), carregar() || {});
function salvar() { mem = S; if (S.demo) return; try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
if (LICENCA.url && !L.ok && S.ativo) S.ativo = false;
if (S.demo) { S = Object.assign(novo(), carregar() || {}); S.demo = false; }
let V = {tela: 'hoje', dia: null, hSel: 'le', modo: null};

function aplicarTema() {
  const r = document.documentElement;
  if (S.tema === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', S.tema);
}

/* ---------- Licença ---------- */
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

/* ---------- Regras do desafio ---------- */
function diaAtual() { if (!S.inicio) return 1; return clamp(diffDays(S.inicio, hoje()) + 1, 1, 21); }
function dataDoDia(n) { return S.inicio ? addDays(S.inicio, n - 1) : hoje(); }
function liberado(n) { return S.liberarTudo || n <= diaAtual(); }
function H(n) { return S.h[n] || (S.h[n] = {le: 0, in: 0, at: 0, so: 0, hs: 0, r: {}}); }
function campos(n) {
  const ids = DIA(n).b.filter(b => b.id).map(b => b.id); ids.push('ler.' + n);
  if (n === 1) criticas().forEach(a => ['a', 'b', 'c'].forEach(x => ids.push('crit.' + a.id + '.' + x)));
  return ids;
}
function preenchido(id) { const v = S.f[id]; return v !== undefined && v !== null && v !== '' && v !== false; }
function progressoConteudo(n) { const c = campos(n); return c.length ? c.filter(preenchido).length / c.length : 0; }
function pontosHab(n, k) {
  const m = DIA(n).meta; if (!m) return 0; const h = S.h[n] || {};
  if (k === 'so') return h.so ? 1 : 0;
  const meta = HAB.find(x => x.k === k).meta(m); return meta ? clamp(num(h[k]) / meta, 0, 1) : 0;
}
function nota(n) {
  const c = progressoConteudo(n);
  if (!DIA(n).meta) return Math.round(c * 100);
  const h = S.h[n] || {r: {}};
  const hab = HAB.reduce((s, x) => s + pontosHab(n, x.k), 0) * 10;
  const rel = RELS.reduce((s, [k]) => s + ((h.r || {})[k] ? 5 : 0), 0);
  return Math.round(hab + rel + c * 45);
}
function temAlgo(n) { return !!S.done[n] || nota(n) > 0; }
function notasFeitas() { const a = []; for (let n = 1; n <= 21; n++) if (S.done[n]) a.push(nota(n)); return a; }
function media() { const a = notasFeitas(); return a.length ? Math.round(a.reduce((s, x) => s + x, 0) / a.length) : 0; }
function sequencia() { let best = 0, cur = 0; for (let n = 1; n <= 21; n++) { if (S.done[n]) { cur++; best = Math.max(best, cur); } else cur = 0; } return best; }
const MCI = () => DIA(1).b.filter(b => b.t === 'nota');
function criticas() {
  const it = MCI().filter(b => preenchido(b.id)).map(b => ({id: b.id, x: b.x, v: num(S.f[b.id])}));
  if (it.length < 15) return it.length >= 5 ? it.sort((a, b) => a.v - b.v).slice(0, 5) : [];
  return it.sort((a, b) => a.v - b.v).slice(0, 5);
}

/* ---------- Utilidades de tela ---------- */
function toast(t) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 2600); }
function sheet(html, ligar) {
  fechar();
  const bg = document.createElement('div'); bg.className = 'sheetbg'; bg.innerHTML = `<div class="sheet" role="dialog" aria-modal="true">${html}</div>`;
  bg.addEventListener('click', e => { if (e.target === bg) fechar(); });
  document.body.appendChild(bg); ligar && ligar(bg.querySelector('.sheet'));
}
function fechar() { document.querySelectorAll('.sheetbg').forEach(x => x.remove()); }
function confete() {
  const c = document.createElement('div'); c.className = 'confetti';
  const cores = ['#f2c230', '#c4902a', '#ffffff', '#0d2a52', '#f6cf4a'];
  for (let i = 0; i < 70; i++) { const p = document.createElement('i'); p.style.left = Math.random() * 100 + 'vw'; p.style.background = cores[i % 5]; p.style.animationDuration = (1.8 + Math.random() * 1.6) + 's'; p.style.animationDelay = Math.random() * .5 + 's'; c.appendChild(p); }
  document.body.appendChild(c); setTimeout(() => c.remove(), 4200);
  try { navigator.vibrate && navigator.vibrate([30, 40, 30]); } catch (e) {}
}
function ir(tela, dia) { if (tela === 'dia' && dia && dia !== V.dia && V.tela !== 'dia') V.modo = null; if (tela !== 'dia') V.modo = null; if (tela === 'dia' && V.tela === 'dia' && dia !== V.dia) V.modo = null; V.tela = tela; if (dia) V.dia = dia; render(); window.scrollTo(0, 0); }

/* ---------- Render principal ---------- */
const app = $('#app');
const TABS = [['hoje', 'Hoje'], ['jornada', 'Jornada'], ['habitos', 'Hábitos'], ['evolucao', 'Evolução']];
function render() {
  aplicarTema();
  document.querySelector('.bgart').style.display = S.ativo ? '' : 'none';
  if (!S.ativo) { app.innerHTML = telaAtivacao(); ligarAtivacao(); return; }
  if (!S.inicio) { S.inicio = hoje(); salvar(); }
  const emDia = V.tela === 'dia' || V.tela === 'inicio' || V.tela === 'texto';
  app.innerHTML = `<div class="wrap">
    ${emDia ? '' : `<header class="top"><div class="brand"><img class="lm" src="icones/marca-azul.png" alt=""><img class="dm" src="icones/marca.png" alt="">Desafio 21 Dias</div><div class="sp"></div><span class="chip">${esc(dataCurta(hoje()))}</span><button class="iconbtn" id="cfg" aria-label="Ajustes">${IC.gear}</button></header>`}
    ${S.demo ? `<section class="card demo" style="margin-bottom:14px"><b>Você está vendo uma demonstração.</b><p class="small mute" style="margin:4px 0 10px">Os dados de exemplo não ficam salvos. Para usar com as suas respostas, ative a sua licença.</p><button class="pillbtn sm" id="sairdemo">Ativar minha licença</button></section>` : ''}
    <main id="tela">${TELAS[V.tela]()}</main></div>
    ${emDia ? '' : `<nav class="tabs" aria-label="Seções">${TABS.map(([id, n]) => `<button data-tab="${id}" class="${V.tela === id ? 'on' : ''}">${n}</button>`).join('')}</nav>`}`;
  app.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => ir(b.dataset.tab));
  $('#cfg') && ($('#cfg').onclick = ajustes);
  $('#sairdemo') && ($('#sairdemo').onclick = () => { S = Object.assign(novo(), carregar() || {}); S.demo = false; S.ativo = false; render(); });
  LIGAR[V.tela] && LIGAR[V.tela]($('#tela'));
}

/* ---------- Gráficos ---------- */
function gauge(v) {
  const r = 70, cx = 85, cy = 90, a0 = Math.PI, len = Math.PI * r, off = len * (1 - clamp(v, 0, 100) / 100);
  const p = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  return `<div class="gauge"><svg viewBox="0 0 170 118"><path d="${p}" stroke="var(--track)" stroke-width="14" fill="none" stroke-linecap="round"/><path d="${p}" stroke="url(#gg)" stroke-width="14" fill="none" stroke-linecap="round" stroke-dasharray="${len}" stroke-dashoffset="${off}" style="transition:stroke-dashoffset .8s cubic-bezier(.2,.8,.2,1)"/></svg><div class="v"><b>${v}</b><span>de 100</span></div></div>`;
}
function ring(frac) { const r = 28, c = 2 * Math.PI * r; return `<svg class="ring" viewBox="0 0 66 66"><circle class="bgc" cx="33" cy="33" r="${r}"/><circle class="fg" cx="33" cy="33" r="${r}" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - clamp(frac, 0, 1))}" transform="rotate(-90 33 33)"/></svg>`; }
function minibars(k, ate) {
  const ds = []; for (let n = Math.max(2, ate - 6); n <= ate; n++) ds.push(n);
  while (ds.length < 7) ds.unshift(null);
  return `<div class="minibars">${ds.map(n => { if (!n) return '<i style="height:4px;opacity:.4"></i>'; const f = pontosHab(n, k); return `<i class="${f >= 1 ? 'on' : ''}" style="height:${Math.max(8, f * 100)}%"></i>`; }).join('')}</div>`;
}
const PATH = (() => { // 21 pontos subindo a montanha, do pé ao topo
  const pts = []; for (let i = 0; i < 21; i++) { const t = i / 20; const y = 300 - t * 236; const x = 200 + Math.sin(t * Math.PI * 3.2) * (120 * (1 - t) + 14); pts.push([Math.round(x), Math.round(y)]); }
  return pts;
})();
function montanha() {
  const at = diaAtual();
  const d = PATH.map((p, i) => (i ? 'L' : 'M') + p[0] + ' ' + p[1]).join(' ');
  return `<svg class="mtn" viewBox="0 0 400 330" role="img" aria-label="Montanha do desafio: ${Object.keys(S.done).length} de 21 dias concluídos">
    <defs><linearGradient id="mt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="light-dark(#c9a470,#1b3a66)"/><stop offset="1" stop-color="light-dark(#8e6a3c,#0a1a31)"/></linearGradient>
    <linearGradient id="mt2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
    <path d="M-10 330 L70 230 L110 250 L200 40 L290 220 L330 200 L410 330Z" fill="url(#mt)"/>
    <path d="M200 40 L160 130 L185 120 L200 140 L222 118 L240 128Z" fill="url(#mt2)"/>
    <path d="${d}" fill="none" stroke="rgba(242,194,48,.35)" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/>
    ${PATH.map((p, i) => { const n = i + 1, feito = S.done[n], cur = n === at && !feito; return `${cur ? `<circle cx="${p[0]}" cy="${p[1]}" r="9" fill="#f2c230" opacity=".5" class="pulse"/>` : ''}<circle class="pt" cx="${p[0]}" cy="${p[1]}" r="${feito ? 6 : cur ? 6.5 : 4}" fill="${feito ? '#f2c230' : cur ? '#fff' : 'rgba(255,255,255,.35)'}" ${feito ? 'style="filter:drop-shadow(0 0 5px rgba(242,194,48,.9))"' : ''}/>`; }).join('')}
    <line x1="200" y1="40" x2="200" y2="6" stroke="light-dark(#3a2a12,#fff)" stroke-width="2"/>
    <path d="M200 6 L236 14 L200 24Z" fill="${S.done[21] ? '#f2c230' : '#c0532e'}"/><text x="207" y="19" font-size="9" font-weight="700" fill="#fff">21</text>
  </svg>`;
}
function radar(series, labels) {
  const N = labels.length, cx = 200, cy = 180, R = 130;
  const P = (i, v) => { const a = -Math.PI / 2 + i * 2 * Math.PI / N; return [cx + Math.cos(a) * R * v / 10, cy + Math.sin(a) * R * v / 10]; };
  let g = '';
  for (const lv of [2.5, 5, 7.5, 10]) g += `<polygon points="${labels.map((_, i) => P(i, lv).join(',')).join(' ')}" fill="none" stroke="var(--line)"/>`;
  labels.forEach((l, i) => { const [x, y] = P(i, 10); g += `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="var(--line)"/>`; const [tx, ty] = P(i, 12.2); g += `<text x="${tx}" y="${ty}" font-size="10.5" font-weight="600" fill="var(--mute)" text-anchor="${Math.abs(tx - cx) < 8 ? 'middle' : tx > cx ? 'start' : 'end'}" dominant-baseline="middle">${esc(l)}</text>`; });
  series.forEach(s => { g += `<polygon points="${s.v.map((v, i) => P(i, v ?? 0).join(',')).join(' ')}" fill="${s.fill}" stroke="${s.stroke}" stroke-width="2.2" stroke-linejoin="round"/>`; s.v.forEach((v, i) => { if (v == null) return; const [x, y] = P(i, v); g += `<circle cx="${x}" cy="${y}" r="3" fill="${s.stroke}"/>`; }); });
  return `<svg viewBox="-40 0 480 360">${g}</svg>`;
}

/* ---------- Telas ---------- */
const TELAS = {}, LIGAR = {};
function saudacao() { const h = new Date().getHours(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; }

TELAS.hoje = () => {
  const n = diaAtual(), d = DIA(n), f = faseDe(n), nt = nota(n), m = d.meta, h = H(n);
  const abertos = []; for (let i = 1; i < n; i++) if (!S.done[i]) abertos.push(i);
  const fim = S.done[21];
  return `<section class="hero"><div class="eyebrow">${saudacao()}${S.nome ? ', ' + esc(capNome(S.nome)) : ''}.</div>
    <h1>${fim ? 'Concluído' : 'Dia ' + n}<small>${fim ? '21 de 21' : 'de 21'}</small></h1>
    <p class="sub">${esc(dataLonga(hoje()))} · Fase <b>${esc(f.n)}</b></p></section>
  ${!S.f.inicioVisto || n === 1 && !S.done[1] ? `<section class="card startcard" style="margin-bottom:14px"><span class="dn">★</span><span class="dt"><b>Comece por aqui</b><span>Carta ao leitor, apresentação, introdução e como usar o app</span></span><button class="pillbtn sm" id="comece">Abrir</button></section>` : ''}
  <div class="grid dash"><div class="col">
    <section class="card"><div class="score"><div><h3>Nota do dia</h3>
      <p class="faltam">${nt >= 100 ? 'Dia completo' : `Faltam<br>${100 - nt} pontos`}</p>
      <button class="pillbtn" data-abrir="${n}">${S.done[n] ? 'Rever o dia' : lido(n) ? 'Praticar o Dia ' + n : 'Ler o Dia ' + n}</button></div>${gauge(nt)}</div>
      ${abertos.length ? `<p class="small mute" style="margin-top:14px">${abertos.length === 1 ? 'O Dia ' + abertos[0] + ' ainda está aberto.' : 'Os dias ' + abertos.slice(0, 4).join(', ') + (abertos.length > 4 ? '...' : '') + ' ainda estão abertos.'} <button class="link" data-abrir="${abertos[0]}" style="border:0;background:none;font-weight:700;text-decoration:underline;padding:0;color:inherit">Abrir o Dia ${abertos[0]}</button></p>` : ''}
    </section>
    <section class="card readcard"><div class="row sp"><h3>Leitura de hoje</h3><span class="small mute">${minutosLeitura(n)} min</span></div><div class="phase" style="margin-top:12px">Fase ${esc(f.n)} · ${esc(f.d)}</div>
      <h2 class="daytitle">${esc(d.titulo)}</h2><p class="mute small">${esc(d.sub)}</p>
      <p class="excerpt">${esc(trecho(n))}</p>
      <div class="row small" style="gap:14px;flex-wrap:wrap;margin:10px 0 4px">${lido(n) ? '<span class="okbadge">Leitura feita</span>' : ''}${d.ferramenta ? `<span class="mute">Ferramenta: <b style="color:var(--ink)">${esc(d.ferramenta)}</b></span>` : ''}</div>
      <div class="row sp small mute" style="margin:12px 0 6px"><span>Respostas do dia</span><span>${Math.round(progressoConteudo(n) * 100)}%</span></div><div class="bar"><i style="width:${progressoConteudo(n) * 100}%"></i></div>
      <div class="row" style="margin-top:14px;gap:8px"><button class="pillbtn ${lido(n) ? 'ghost' : ''}" data-ler="${n}">${lido(n) ? 'Reler' : 'Ler o Dia ' + n}</button><button class="pillbtn ${lido(n) ? '' : 'ghost'}" data-pratica="${n}">Prática</button></div>
      <p class="frase">${esc(d.frase)}</p></section>
    ${m ? habCards(n) : `<section class="card"><h3>Hábitos-âncora</h3><p style="margin:10px 0 0;line-height:1.55">Hoje você não executa hábitos. Amanhã começam a leitura, a interioridade, o movimento e o sono, pequenos e progressivos. Hoje é dia de enxergar a sua vida com clareza.</p></section>`}
    ${m ? `<section class="card"><div class="row sp"><h3>Vida relacional</h3><span class="small mute">${RELS.filter(([k]) => (h.r || {})[k]).length} de 3</span></div>
      <div class="rel">${RELS.map(([k, t]) => `<button class="tog ${(h.r || {})[k] ? 'on' : ''}" data-rel="${k}"><span class="bx">${IC.check}</span>${t}</button>`).join('')}</div></section>` : ''}
  </div><div class="col">
    ${constancia(n)}
    <section class="card"><div class="row sp"><h3>Sua subida</h3><span class="small mute">${Object.keys(S.done).length} de 21</span></div>${montanha()}
      <p class="small mute" style="text-align:center;margin-top:2px">${fim ? 'Você chegou ao topo.' : `Faltam ${21 - Object.keys(S.done).length} dias para o topo.`}</p></section>
  </div></div>`;
};
function habCards(n) {
  const m = DIA(n).meta, h = H(n);
  const le = num(h.le), inn = num(h.in), at = num(h.at);
  const c = (k, body, ok) => `<section class="card hcard ${ok ? 'okk' : ''}" data-card="${k}">${body}</section>`;
  const okb = '<span class="okbadge">Meta cumprida</span>';
  return `<div class="hab">
    ${c('le', `<div class="top2"><div><div class="lbl">Leitura</div><div class="big">${le}</div><div class="meta">de ${m.leitura} páginas</div></div><div class="glassfill" aria-hidden="true"><i style="height:${clamp(le / m.leitura, 0, 1) * 100}%"></i></div></div>
      <div class="act"><button class="pillbtn mini" data-h="le" data-d="-1" aria-label="Menos uma página">−</button><button class="pillbtn" data-h="le" data-d="1">+1 página</button></div>`, le >= m.leitura)}
    ${c('in', `<div class="top2"><div><div class="lbl">Interioridade</div><div class="big" id="inval">${inn}</div><div class="meta">de ${m.inter} minutos</div></div>${ring(inn / m.inter)}</div>
      <div class="act"><button class="pillbtn" id="timer">${V.timer ? 'Parar' : 'Iniciar ' + m.inter + ' min'}</button><button class="pillbtn mini" data-h="in" data-d="1" aria-label="Mais um minuto">+1</button></div>`, inn >= m.inter)}
    ${c('at', `<div class="top2"><div><div class="lbl">Atividade</div><div class="big">${at}</div><div class="meta">de ${m.ativ} minutos</div></div>${ring(at / m.ativ)}</div>
      ${minibars('at', n)}
      <div class="act"><button class="pillbtn mini" data-h="at" data-d="-5" aria-label="Menos cinco minutos">−</button><button class="pillbtn" data-h="at" data-d="5">+5 min</button></div>`, at >= m.ativ)}
    ${c('so', `<div class="top2"><div><div class="lbl">Sono</div><div class="sonoTxt">${h.so ? 'Cumprido' : 'A cumprir'}</div><div class="meta">Meta: ${esc(m.sono)}</div></div><div class="moon ${h.so ? 'on' : ''}">${IC.sono}</div></div>
      <div class="act"><button class="pillbtn ${h.so ? 'ghost' : ''}" data-sono="1">${h.so ? 'Desfazer' : 'Cumpri o sono'}</button></div>`, !!h.so)}
  </div>`;
}
function constancia(n) {
  const ds = []; for (let i = Math.max(1, n - 6); i <= Math.max(n, 7) && i <= 21; i++) ds.push(i);
  const vals = ds.map(i => ({i, v: i <= n ? nota(i) : null}));
  const med = media();
  return `<section class="card"><div class="row sp"><h3>Constância</h3><span class="small mute">${med ? med + ' de média' : 'Sua média aparece aqui'}</span></div>
    <div class="cbars">${vals.map(o => `<div class="c ${o.v == null ? 'vazio' : ''} ${o.i === n ? 'hoje' : ''}"><b>${o.v == null ? '' : o.v}</b><i style="height:${o.v == null ? 6 : Math.max(6, o.v) * 1.15}px"></i><span>D${o.i}</span></div>`).join('')}</div></section>`;
}
LIGAR.hoje = el => {
  const n = diaAtual();
  el.querySelectorAll('[data-abrir]').forEach(b => b.onclick = () => { V.volta = 'hoje'; ir('dia', Number(b.dataset.abrir)); });
  el.querySelectorAll('[data-ler]').forEach(b => b.onclick = () => { V.volta = 'hoje'; V.tela = 'hoje'; ir('dia', Number(b.dataset.ler)); V.modo = 'ler'; render(); });
  el.querySelectorAll('[data-pratica]').forEach(b => b.onclick = () => { V.volta = 'hoje'; ir('dia', Number(b.dataset.pratica)); V.modo = 'praticar'; render(); });
  const cm = $('#comece'); if (cm) cm.onclick = () => { V.volta = 'hoje'; ir('inicio'); };
  ligarHabitos(el, n, () => render());
};
function ligarHabitos(el, n, depois) {
  const m = DIA(n).meta; if (!m) return;
  el.querySelectorAll('[data-h]').forEach(b => b.onclick = () => {
    const h = H(n), k = b.dataset.h, lim = k === 'le' ? 200 : 300;
    h[k] = clamp(num(h[k]) + Number(b.dataset.d), 0, lim); salvar();
    const meta = HAB.find(x => x.k === k).meta(m);
    if (num(h[k]) === meta && Number(b.dataset.d) > 0) { toast('Meta de ' + HAB.find(x => x.k === k).n.toLowerCase() + ' cumprida'); try { navigator.vibrate && navigator.vibrate(25); } catch (e) {} }
    depois();
  });
  el.querySelectorAll('[data-sono]').forEach(b => b.onclick = () => { const h = H(n); h.so = h.so ? 0 : 1; salvar(); if (h.so) toast('Sono registrado'); depois(); });
  el.querySelectorAll('[data-rel]').forEach(b => b.onclick = () => { const h = H(n); h.r = h.r || {}; h.r[b.dataset.rel] = h.r[b.dataset.rel] ? 0 : 1; salvar(); depois(); });
  el.querySelectorAll('[data-hset]').forEach(i => i.onchange = () => { const h = H(n); h[i.dataset.hset] = clamp(num(i.value), 0, 300); salvar(); depois(); });
  const t = el.querySelector('#timer');
  if (t) t.onclick = () => {
    if (V.timer) { clearInterval(V.timer.id); V.timer = null; depois(); return; }
    const h = H(n), ini = Date.now(), base = num(h.in);
    V.timer = {id: setInterval(() => {
      const mins = Math.floor((Date.now() - ini) / 60000);
      const alvo = base + mins;
      if (alvo !== num(h.in)) { h.in = Math.min(alvo, 300); salvar(); }
      const iv = document.getElementById('inval'); if (iv) iv.textContent = h.in;
      const seg = Math.floor((Date.now() - ini) / 1000) % 60, tb = document.getElementById('timer');
      if (tb) tb.textContent = 'Parar · ' + mins + ':' + pad(seg);
      if (num(h.in) >= m.inter && base < m.inter) { clearInterval(V.timer.id); V.timer = null; toast('Interioridade cumprida'); try { navigator.vibrate && navigator.vibrate([40, 60, 40]); } catch (e) {} depois(); }
    }, 1000)};
    depois();
  };
}

/* Leitura */
const LEITURA = ['h2', 'p', 'ul', 'ol', 'callout', 'quote'];
function palavras(n) { return DIA(n).b.reduce((s, b) => s + (b.x ? b.x.split(/\s+/).length : 0) + (b.i ? b.i.join(' ').split(/\s+/).length : 0), 0); }
function minutosLeitura(n) { return Math.max(3, Math.round(palavras(n) / 180)); }
function lido(n) { return !!S.f['ler.' + n]; }
function trecho(n) {
  const bs = DIA(n).b; let s = '';
  for (let i = bs.findIndex(b => b.t === 'p'); i >= 0 && i < bs.length && s.length < 240; i++) {
    const b = bs[i]; if (b.t === 'h2' && s) break;
    if (b.t === 'p') s += (s ? ' ' : '') + b.x.replace(/\n/g, ' ');
    else if (b.t === 'ul' || b.t === 'ol') s += ' ' + b.i.join(', ') + '.';
    else if (b.t === 'callout' || b.t === 'quote') s += ' ' + b.x.replace(/\n/g, ' ');
  }
  return s.replace(/:\s+\./, ':').trim() || DIA(n).sub;
}
function leituraHtml(n, secs) {
  const d = DIA(n), m = d.meta;
  return secs.map(s => {
    const out = []; let perg = [];
    const flush = () => { if (perg.length) { out.push(`<div class="prompts"><div class="pk">Para responder na prática</div><ul>${perg.map(x => `<li>${br(x)}</li>`).join('')}</ul></div>`); perg = []; } };
    for (const b of s.items) {
      if (LEITURA.includes(b.t)) { flush(); out.push(bloco(b, n)); continue; }
      if (b.t === 'q' || b.t === 'id' || b.t === 'nota' || b.t === 'txt' || b.t === 'num' || b.t === 'choice' || b.t === 'task') { perg.push(b.t === 'id' ? '“' + b.x.replace('___', '...') + '”' : b.x); continue; }
      if (b.t === 'habitos' && m) { flush(); out.push(`<div class="callout">Hábitos-âncora de hoje: leitura de ${m.leitura} páginas, interioridade por ${m.inter} minutos, atividade física por ${m.ativ} minutos e sono (${esc(m.sono)}).</div>`); continue; }
      if (b.t === 'relacional') { flush(); out.push(`<p>Vida relacional: um gesto consciente no relacionamento, presença real com a família e um contato simples com amigos.</p>`); continue; }
      if (b.t === 'criticas') { flush(); out.push(`<p>Para cada uma das 5 menores notas, responda: como essa área drena meu tempo no dia a dia? Como ela drena minha energia mental e emocional? Que tipo de procrastinação ou desorganização ela gera?</p>`); continue; }
    }
    flush();
    if (!out.length) return '';
    return `<section class="sec lsec">${s.h ? `<div class="h">${esc(s.h.x)}</div>${s.h.sub ? `<div class="tool">${esc(s.h.sub)}</div>` : ''}` : ''}${out.join('')}</section>`;
  }).join('');
}

/* Textos do livro */
const minTexto = k => Math.max(2, Math.round(TEXTOS[k].b.reduce((s, b) => s + (b.x || (b.i || []).join(' ')).split(/\s+/).length, 0) / 180));
const rico = s => br(s).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>');
function linhaTexto(k, bloqueado) {
  const t = TEXTOS[k], visto = S.f['txt.' + k];
  return `<button class="drow ${visto ? 'feito' : ''} ${bloqueado ? 'bloq' : ''}" data-texto="${k}" ${bloqueado ? 'aria-disabled="true"' : ''}><span class="dn">${visto ? IC.check.replace('<svg', '<svg width="18" height="18"') : '❧'}</span><span class="dt"><b>${esc(t.titulo)}</b><span>${esc(t.eb)} · ${minTexto(k)} min</span></span><span class="mute">›</span></button>`;
}
function ligarTextos(el, volta) { el.querySelectorAll('[data-texto]').forEach(b => b.onclick = () => { if (b.getAttribute('aria-disabled')) { toast('Libera no Dia 21'); return; } V.voltaT = volta; V.texto = b.dataset.texto; ir('texto'); }); }
TELAS.texto = () => {
  const k = V.texto, t = TEXTOS[k];
  const corpo = t.b.map(b => {
    if (b.t === 'h2') return `<h3 class="h2">${esc(b.x)}</h3>`;
    if (b.t === 'p') return `<p>${rico(b.x)}</p>`;
    if (b.t === 'ul') return `<ul>${b.i.map(x => `<li>${rico(x)}</li>`).join('')}</ul>`;
    if (b.t === 'callout') return `<div class="callout">${rico(b.x)}</div>`;
    if (b.t === 'quote') return `<p class="quote">“${br(b.x)}”</p>`;
    if (b.t === 'sig') return `<p class="sig">${br(b.x)}</p>`;
    return '';
  }).join('');
  const seq = ['carta', 'apresentacao', 'introducao'], i = seq.indexOf(k), prox = i >= 0 && i < 2 ? seq[i + 1] : null;
  return `<div class="doc"><div class="sticky"><div class="row sp"><button class="back" id="voltar">‹ ${V.voltaT === 'jornada' ? 'Jornada' : 'Comece por aqui'}</button><span class="small mute">Leitura de ${minTexto(k)} minutos</span></div></div>
  <header class="dhead"><div class="phase">${esc(t.eb)}</div><div class="dnum" style="font-size:clamp(40px,10vw,64px)">${esc(t.titulo)}</div><p class="sub">${esc(t.sub)}</p></header>
  <section class="card sec lsec">${corpo}</section>
  ${prox ? `<button class="pillbtn gold full" id="prox" style="min-height:54px;font-size:17px">Próxima leitura: ${esc(TEXTOS[prox].titulo)}</button>` : k === 'introducao' ? `<button class="pillbtn gold full" id="irdia1" style="min-height:54px;font-size:17px">${S.done[1] ? 'Voltar ao painel' : 'Ler o Dia 1'}</button>` : `<button class="pillbtn full" id="voltar2" style="min-height:54px;font-size:17px">Voltar</button>`}</div>`;
};
LIGAR.texto = el => {
  S.f['txt.' + V.texto] = true; salvar();
  const back = () => ir(V.voltaT || 'inicio');
  $('#voltar').onclick = back; if ($('#voltar2')) $('#voltar2').onclick = back;
  if ($('#prox')) $('#prox').onclick = () => { const seq = ['carta', 'apresentacao', 'introducao']; V.texto = seq[seq.indexOf(V.texto) + 1]; ir('texto'); };
  if ($('#irdia1')) $('#irdia1').onclick = () => { if (S.done[1]) ir('hoje'); else { V.volta = 'hoje'; ir('dia', 1); V.modo = 'ler'; render(); } };
};

/* Comece por aqui */
TELAS.inicio = () => {
  const hab = [['Leitura', DIAS[1].meta.leitura + ' páginas', DIAS[20].meta.leitura + ' páginas'], ['Interioridade', DIAS[1].meta.inter + ' minutos', DIAS[20].meta.inter + ' minutos'], ['Atividade física', DIAS[1].meta.ativ + ' minutos', DIAS[20].meta.ativ + ' minutos'], ['Sono', DIAS[1].meta.sono, DIAS[20].meta.sono]];
  return `<div class="doc"><div class="sticky"><div class="row sp"><button class="back" id="voltar">‹ ${V.volta === 'jornada' ? 'Jornada' : 'Hoje'}</button><span class="small mute">Antes do Dia 1</span></div></div>
  <header class="dhead"><div class="phase">Antes do Dia 1</div><div class="dnum" style="font-size:clamp(44px,11vw,72px)">Comece por aqui</div><p class="sub">21 dias de tarefas para reorganizar a sua mente, a sua rotina e os seus resultados.</p></header>
  <section class="card dlist" style="margin-bottom:14px"><div class="h" style="padding:6px 4px 10px">Leia antes do Dia 1</div>${['carta', 'apresentacao', 'introducao'].map(k => linhaTexto(k)).join('')}</section>
  <section class="card sec lsec"><div class="h">O que é o desafio</div>
    <p>O Desafio 21 Dias é um programa de transformação de hábitos e rotina, organizado em 5 fases progressivas. Cada dia traz uma leitura, uma ferramenta prática, tarefas e uma frase-âncora.</p>
    <p>Este desafio não começa com produtividade. Começa com vida real. Por isso o Dia 1 é de clareza: você não executa nada, só enxerga a sua vida como ela está hoje.</p>
    <div class="callout">Não pule dias. Cada dia foi construído sobre o anterior.</div></section>
  <section class="card sec lsec"><div class="h">Como usar o app, todo dia</div>
    <ol class="passos"><li><b>Leia o dia.</b> Abra o dia e comece pela aba Leitura. É o texto completo do livro para aquele dia.</li>
    <li><b>Faça a prática.</b> Na aba Prática ficam a ferramenta do dia, as perguntas, as tarefas e a frase de identidade. O que você escreve fica salvo na hora.</li>
    <li><b>Registre os hábitos-âncora.</b> No painel Hoje, toque em +1 página, +5 min, no timer de interioridade e em Cumpri o sono.</li>
    <li><b>Conclua o dia.</b> No fim da prática, toque em Concluir. Sua montanha sobe um ponto.</li></ol></section>
  <section class="card sec lsec"><div class="h">As 5 fases</div>
    ${FASES.map(f => `<div class="fase"><b>${esc(f.n)}</b><span>${esc(f.d)}</span><em>Dias ${f.de} a ${f.ate}</em></div>`).join('')}</section>
  <section class="card sec lsec"><div class="h">Os hábitos-âncora</div>
    <p>A partir do Dia 2, quatro hábitos pequenos e progressivos entram na sua rotina, todos os dias, mesmo sem vontade.</p>
    <div class="tab"><span></span><b>Dia 2</b><b>Dia 21</b>${hab.map(h => `<span>${h[0]}</span><i>${esc(h[1])}</i><i>${esc(h[2])}</i>`).join('')}</div>
    <p style="margin-top:12px">Junto com eles vem a vida relacional: um gesto consciente no relacionamento, presença real com a família e um contato simples com amigos.</p></section>
  <section class="card sec lsec"><div class="h">A nota do dia</div>
    <p>A nota vai de 0 a 100 e mostra o quanto você cumpriu do dia. No Dia 1 ela vem só da leitura e das respostas. Do Dia 2 em diante: hábitos-âncora valem 40 pontos, vida relacional 15 e a leitura com a prática 45.</p>
    <div class="callout">Dia difícil não é dia zerado. Faça o mínimo e siga. No Dia 12 você monta a sua Rotina Mínima Viável para isso.</div></section>
  <section class="card sec lsec"><div class="h">Suas respostas</div>
    <p>Tudo o que você escreve fica guardado só neste aparelho. Ninguém da Produtivamente tem acesso. Em Ajustes você pode baixar uma cópia de segurança.</p></section>
  <section class="card dlist" style="margin-bottom:14px">${linhaTexto('autor')}</section>
  <button class="pillbtn gold full" id="irdia1" style="min-height:54px;font-size:17px">${S.done[1] ? 'Voltar ao painel' : 'Ler o Dia 1'}</button></div>`;
};
LIGAR.inicio = el => {
  S.f.inicioVisto = true; salvar();
  $('#voltar').onclick = () => ir(V.volta || 'hoje');
  ligarTextos(el, 'inicio');
  $('#irdia1').onclick = () => { if (S.done[1]) ir('hoje'); else { V.volta = 'hoje'; V.modo = 'ler'; ir('dia', 1); } };
};

/* Jornada */
TELAS.jornada = () => {
  const at = diaAtual();
  return `<section class="hero"><div class="eyebrow">21 dias, 5 fases</div><h1>Jornada</h1><p class="sub">${Object.keys(S.done).length} dias concluídos · média <b>${media()}</b></p></section>
  <div class="doc"><button class="card startcard" id="comece"><span class="dn">★</span><span class="dt"><b>Comece por aqui</b><span>Carta ao leitor, apresentação, introdução e como usar o app</span></span><span class="mute">›</span></button>${FASES.map(f => {
    const ds = []; for (let n = f.de; n <= f.ate; n++) ds.push(n);
    const feitos = ds.filter(n => S.done[n]).length;
    return `<div class="phaseh">${ring(feitos / ds.length).replace('class="ring"', 'class="ring" style="width:44px;height:44px"')}<div><div class="pn">${esc(f.n)}</div><div class="pd">${esc(f.d)} · Dias ${f.de} a ${f.ate}</div></div></div>
    <section class="card dlist">${ds.map(n => { const d = DIA(n), lib = liberado(n), st = S.done[n] ? 'feito' : n === at ? 'hoje' : lib ? '' : 'bloq';
      return `<button class="drow ${st}" data-dia="${n}" ${lib ? '' : 'aria-disabled="true"'}><span class="dn" ${lido(n) && !S.done[n] ? 'style="border-color:var(--gold2)"' : ''}>${S.done[n] ? IC.check.replace('<svg', '<svg width="18" height="18"') : n}</span><span class="dt"><b>${esc(d.titulo)}</b><span>${lib ? (n === at && !S.done[n] ? 'Hoje · ' : '') + esc(d.ferramenta || d.sub) : 'Libera em ' + esc(dataCurta(dataDoDia(n)))}</span></span>${lib && temAlgo(n) ? `<span class="nt">${nota(n)}</span>` : ''}</button>`; }).join('')}</section>`;
  }).join('')}
  <div class="phaseh"><div class="pn" style="padding-left:4px">Encerramento</div></div>
  <section class="card dlist">${linhaTexto('cartafinal', !liberado(21))}${linhaTexto('leituras')}</section></div>`;
};
LIGAR.jornada = el => { $('#comece').onclick = () => { V.volta = 'jornada'; ir('inicio'); }; ligarTextos(el, 'jornada'); ligarJornada(el); };
const ligarJornada = el => el.querySelectorAll('[data-dia]').forEach(b => b.onclick = () => { const n = Number(b.dataset.dia); if (!liberado(n)) { toast('O Dia ' + n + ' libera em ' + dataCurta(dataDoDia(n))); return; } V.volta = 'jornada'; ir('dia', n); });

/* Dia */
TELAS.dia = () => {
  const n = V.dia || diaAtual(), d = DIA(n), f = faseDe(n);
  const secs = []; let cur = null;
  for (const b of d.b) { if (b.t === 'habitos' && !(cur && cur.h && /Estrutura/.test(cur.h.x))) { cur = {h: {x: 'Estrutura diária fixa'}, items: []}; secs.push(cur); } if (b.t === 'h' || !cur) { cur = {h: b.t === 'h' ? b : null, items: []}; secs.push(cur); if (b.t === 'h') continue; } cur.items.push(b); }
  const modo = V.modo || (lido(n) ? 'praticar' : 'ler');
  return `<div class="doc"><div class="sticky"><div class="row sp"><button class="back" id="voltar">‹ ${{hoje: 'Hoje', evolucao: 'Evolução', inicio: 'Comece por aqui'}[V.volta] || 'Jornada'}</button><div class="seg" role="tablist"><button data-modo="ler" class="${modo === 'ler' ? 'on' : ''}" role="tab">Leitura${lido(n) ? ' ✓' : ''}</button><button data-modo="praticar" class="${modo === 'praticar' ? 'on' : ''}" role="tab">Prática</button></div></div>
    ${modo === 'praticar' ? `<div class="row sp small mute" style="margin-top:10px"><span id="prog">${Math.round(progressoConteudo(n) * 100)}% respondido</span></div><div class="bar" style="margin-top:6px"><i id="progbar" style="width:${progressoConteudo(n) * 100}%"></i></div>` : `<div class="small mute" style="margin-top:10px">Leitura de ${minutosLeitura(n)} minutos</div>`}</div>
    <header class="dhead"><div class="phase">Fase ${esc(f.n)}</div><div class="dnum">Dia ${n}</div><h1>${esc(d.titulo)}</h1><p class="sub">${esc(d.sub)}</p></header>
    ${modo === 'ler' ? leituraHtml(n, secs) + `<div class="fraseFinal"><div class="k">Frase-âncora do dia</div><p>${esc(d.frase)}</p></div>
    <button class="pillbtn gold full" id="lido" style="min-height:54px;font-size:17px">${lido(n) ? 'Ir para a prática' : 'Li a leitura · ir para a prática'}</button>` :
    `${!lido(n) ? `<div class="callout" style="margin-bottom:14px">Você ainda não marcou a leitura deste dia. <button class="link" data-modo="ler" style="border:0;background:none;font-weight:700;text-decoration:underline;padding:0;color:inherit">Ler agora</button></div>` : ''}
    ${secs.map(s => `<section class="card sec">${s.h ? `<div class="h">${esc(s.h.x)}</div>${s.h.sub ? `<div class="tool">${esc(s.h.sub)}</div>` : ''}` : ''}${s.items.map(b => bloco(b, n)).join('')}</section>`).join('')}
    <div class="fraseFinal"><div class="k">Frase-âncora do dia</div><p>${esc(d.frase)}</p></div>
    <button class="pillbtn gold full" id="concluir" style="min-height:54px;font-size:17px">${S.done[n] ? 'Dia concluído · rever nota' : 'Concluir o Dia ' + n}</button>`}
    <div class="row sp" style="margin-top:14px">${n > 1 ? `<button class="pillbtn ghost sm" data-ir="${n - 1}">‹ Dia ${n - 1}</button>` : '<span></span>'}${n < 21 && liberado(n + 1) ? `<button class="pillbtn ghost sm" data-ir="${n + 1}">Dia ${n + 1} ›</button>` : ''}</div></div>`;
};
function val(id) { return S.f[id] ?? ''; }
function bloco(b, n) {
  switch (b.t) {
    case 'h2': return `<h3 class="h2">${esc(b.x)}</h3>`;
    case 'p': return `<p>${br(b.x)}</p>`;
    case 'ul': return `<ul>${b.i.map(x => `<li>${br(x)}</li>`).join('')}</ul>`;
    case 'ol': return `<ol>${b.i.map(x => `<li>${br(x)}</li>`).join('')}</ol>`;
    case 'callout': return `<div class="callout">${br(b.x)}</div>`;
    case 'quote': return `<p class="quote">“${br(b.x)}”</p>`;
    case 'q': return `<div class="f"><label class="l ${b.quote ? 'qt' : ''}" for="f${b.id}">${b.quote ? '“' + br(b.x) + '”' : br(b.x)}</label><textarea class="i" id="f${b.id}" data-f="${b.id}" rows="3" placeholder="Escreva aqui">${esc(val(b.id))}</textarea></div>`;
    case 'area': return `<div class="f"><textarea class="i" data-f="${b.id}" rows="3" aria-label="Sua resposta" placeholder="Escreva aqui">${esc(val(b.id))}</textarea></div>`;
    case 'txt': return `<div class="f"><label class="l" for="f${b.id}">${esc(b.x)}</label><input class="i" id="f${b.id}" data-f="${b.id}" value="${esc(val(b.id))}" autocomplete="off"></div>`;
    case 'data': return `<div class="f"><label class="l" for="f${b.id}">${esc(b.x)}</label><input class="i" type="date" id="f${b.id}" data-f="${b.id}" value="${esc(val(b.id) || '')}" style="max-width:220px"></div>`;
    case 'num': return `<div class="f"><label class="l" for="f${b.id}">${esc(b.x)}</label><div class="inline">${b.u === 'R$' ? '<span class="u">R$</span>' : ''}<input class="i" id="f${b.id}" data-f="${b.id}" inputmode="decimal" value="${esc(val(b.id))}">${b.u !== 'R$' ? `<span class="u">${esc(b.u)}</span>` : ''}</div></div>`;
    case 'nota': { const v = val(b.id), crit = n === 1 && criticas().some(c => c.id === b.id); return `<div class="nota ${crit ? 'crit' : ''}"><span class="lab">${esc(b.x)}${b.h ? `<br><span class="small mute" style="font-weight:500">${esc(b.h)}</span>` : ''}</span><span class="val ${v === '' ? 'vz' : ''}" data-v="${b.id}">${v === '' ? '–' : v}</span><input type="range" min="0" max="10" step="1" data-nota="${b.id}" value="${v === '' ? 5 : v}" aria-label="${esc(b.x)}, nota de 0 a 10"></div>`; }
    case 'choice': return `<div class="f"><label class="l">${esc(b.x)}</label><div class="choice">${b.o.map(o => `<button class="tog ${val(b.id) === o ? 'on' : ''}" data-ch="${b.id}" data-o="${esc(o)}"><span class="bx">${IC.check}</span>${esc(o)}</button>`).join('')}</div></div>`;
    case 'task': return `<button class="task ${val(b.id) ? 'on' : ''}" data-task="${b.id}"><span class="bx">${IC.check}</span><span>${esc(b.x)}</span></button>`;
    case 'id': { const blank = b.x.includes('___'); const [a, z] = b.x.split('___');
      return `<div class="idcard"><div class="k">Identidade</div><p class="s">“${esc(blank ? a.trim() + ' ...' + (z || '').trim() : b.x)}”</p>${blank ? `<input class="i" data-f="${b.id}" value="${esc(val(b.id))}" placeholder="Complete a frase" aria-label="Complete a frase de identidade">` : `<button class="pillbtn sm ${val(b.id) ? 'on' : ''}" data-assumo="${b.id}">${val(b.id) ? 'Assumido' : 'Eu assumo isso'}</button>`}</div>`; }
    case 'habitos': return habBloco(n);
    case 'relacional': return relBloco(n);
    case 'criticas': return critBloco();
  }
  return '';
}
function habBloco(n) {
  const m = DIA(n).meta; if (!m) return '';
  const h = H(n), c = S.comp || {};
  const linha = (k, t, meta, ctrl, ok, extra) => `<div class="hi ${ok ? 'ok' : ''}"><span class="ic">${IC[HAB.find(x => x.k === k).ic]}</span><span class="t"><b>${t}</b><span>${meta}${extra ? ' · ' + esc(extra) : ''}</span></span>${ctrl}</div>`;
  const step = (k, d, un) => `<div class="step"><button data-h="${k}" data-d="-${d}" aria-label="Menos">−</button><b>${num(h[k])}</b><button data-h="${k}" data-d="${d}" aria-label="Mais">+</button></div>`;
  let setup = '';
  if (n === 2) setup = `<div class="callout" style="margin-top:4px">Defina agora horários reais e possíveis. Eles aparecem no seu painel todos os dias.</div>
    ${[['leHora', 'Leitura: horário fixo'], ['leLocal', 'Leitura: local'], ['leLivro', 'Livro escolhido'], ['inHora', 'Interioridade: horário fixo'], ['inLocal', 'Interioridade: local'], ['atHora', 'Movimento: horário fixo'], ['atTipo', 'Tipo de movimento'], ['soHab', 'Horário habitual de dormir'], ['soNovo', 'Novo horário de dormir']].map(([k, t]) => `<div class="f"><label class="l" for="c${k}">${t}</label><input class="i" id="c${k}" data-comp="${k}" value="${esc(c[k] || '')}" ${/Hora|soHab|soNovo/.test(k) ? 'type="time" style="max-width:160px"' : ''}></div>`).join('')}
    <div class="f"><label class="l">Forma de interioridade (uma só)</label><div class="choice">${['Oração em silêncio', 'Leitura de versículo', 'Devocional', 'Gratidão consciente', 'Silêncio intencional'].map(o => `<button class="tog ${c.inForma === o ? 'on' : ''}" data-compch="inForma" data-o="${esc(o)}"><span class="bx">${IC.check}</span>${o}</button>`).join('')}</div></div>`;
  return `<div class="h2" style="font-size:19px;font-weight:700;margin:0 0 4px">Hábitos-âncora de hoje</div><p class="small mute" style="margin-bottom:6px">O mesmo registro do seu painel.</p>${setup}
  <div class="hablist">
    ${linha('le', 'Leitura', m.leitura + ' páginas', step('le', 1), num(h.le) >= m.leitura, c.leHora ? 'às ' + c.leHora : '')}
    ${linha('in', 'Interioridade', m.inter + ' minutos', step('in', 1), num(h.in) >= m.inter, c.inForma || '')}
    ${linha('at', 'Atividade física', m.ativ + ' minutos', step('at', 5), num(h.at) >= m.ativ, c.atTipo || '')}
    ${linha('so', 'Sono', esc(m.sono), `<button class="tog ${h.so ? 'on' : ''}" data-sono="1"><span class="bx">${IC.check}</span>Cumpri</button>`, !!h.so, c.soNovo ? 'dormir às ' + c.soNovo : '')}
  </div>`;
}
function relBloco(n) {
  const h = H(n);
  return `<div class="h2" style="font-size:19px;font-weight:700;margin:16px 0 4px">Vida relacional</div><p class="small mute" style="margin-bottom:6px">Gestos simples e conscientes, todos os dias.</p>
  <div class="rel">${RELS.map(([k, t]) => `<button class="tog ${(h.r || {})[k] ? 'on' : ''}" data-rel="${k}"><span class="bx">${IC.check}</span>${t}</button>`).join('')}</div>
  <div class="f" style="margin-top:12px"><label class="l" for="reln">O que foi feito hoje?</label><textarea class="i" id="reln" data-f="rel.${n}" rows="2" placeholder="Opcional">${esc(val('rel.' + n))}</textarea></div>`;
}
function critBloco() {
  const cs = criticas();
  if (!cs.length) return `<div class="callout">Dê as notas do Mapa de Clareza Integral acima. As 5 menores aparecem aqui, com as três perguntas para cada uma.</div>`;
  const Q = [['a', 'Como essa área drena meu tempo no dia a dia?'], ['b', 'Como ela drena minha energia mental e emocional?'], ['c', 'Que tipo de procrastinação ou desorganização ela gera?']];
  return cs.map(a => `<div class="card" style="box-shadow:none;margin:10px 0;padding:14px"><div class="row sp"><b>${esc(a.x)}</b><span class="okbadge" style="background:#c0532e;color:#fff">${a.v}</span></div>${Q.map(([k, q]) => `<div class="f"><label class="l" style="font-weight:500">${q}</label><textarea class="i" data-f="crit.${a.id}.${k}" rows="2">${esc(val('crit.' + a.id + '.' + k))}</textarea></div>`).join('')}</div>`).join('');
}
LIGAR.dia = el => {
  const n = V.dia || diaAtual();
  $('#voltar').onclick = () => ir(V.volta || 'jornada');
  el.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => { V.modo = b.dataset.modo; render(); window.scrollTo(0, 0); });
  const ld = $('#lido'); if (ld) ld.onclick = () => { const novo = !lido(n); S.f['ler.' + n] = true; salvar(); if (novo) toast('Leitura do Dia ' + n + ' registrada'); V.modo = 'praticar'; render(); window.scrollTo(0, 0); };
  const prog = () => { if (!$('#prog')) return; const p = Math.round(progressoConteudo(n) * 100); $('#prog').textContent = p + '% respondido'; $('#progbar').style.width = p + '%'; };
  let tmr = null;
  el.querySelectorAll('[data-f]').forEach(i => i.oninput = () => { S.f[i.dataset.f] = i.value; clearTimeout(tmr); tmr = setTimeout(() => { salvar(); prog(); }, 350); });
  el.querySelectorAll('[data-nota]').forEach(r => r.oninput = () => {
    S.f[r.dataset.nota] = Number(r.value); const v = el.querySelector(`[data-v="${r.dataset.nota}"]`); v.textContent = r.value; v.classList.remove('vz'); salvar(); prog();
  });
  el.querySelectorAll('[data-nota]').forEach(r => r.onchange = () => { if (n === 1) { const y = window.scrollY; render(); window.scrollTo(0, y); } });
  el.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { const id = b.dataset.ch; S.f[id] = S.f[id] === b.dataset.o ? '' : b.dataset.o; salvar(); el.querySelectorAll(`[data-ch="${id}"]`).forEach(x => x.classList.toggle('on', S.f[id] === x.dataset.o)); prog(); });
  el.querySelectorAll('[data-task]').forEach(b => b.onclick = () => { const id = b.dataset.task; S.f[id] = !S.f[id]; salvar(); b.classList.toggle('on', !!S.f[id]); prog(); });
  el.querySelectorAll('[data-assumo]').forEach(b => b.onclick = () => { const id = b.dataset.assumo; S.f[id] = !S.f[id]; salvar(); b.classList.toggle('on', !!S.f[id]); b.textContent = S.f[id] ? 'Assumido' : 'Eu assumo isso'; prog(); });
  el.querySelectorAll('[data-comp]').forEach(i => i.oninput = () => { S.comp[i.dataset.comp] = i.value; salvar(); });
  el.querySelectorAll('[data-compch]').forEach(b => b.onclick = () => { S.comp[b.dataset.compch] = b.dataset.o; salvar(); el.querySelectorAll(`[data-compch="${b.dataset.compch}"]`).forEach(x => x.classList.toggle('on', x === b)); });
  el.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => ir('dia', Number(b.dataset.ir)));
  ligarHabitos(el, n, () => { const y = window.scrollY; render(); window.scrollTo(0, y); });
  if ($('#concluir')) $('#concluir').onclick = () => {
    const novoDia = !S.done[n]; if (novoDia) { S.done[n] = hoje(); salvar(); confete(); }
    const nt = nota(n), d = DIA(n);
    sheet(`<div class="celebra"><div class="phase" style="justify-content:center">Dia ${n} ${novoDia ? 'concluído' : 'já concluído'}</div><div class="num">${nt}</div><p class="mute">nota do dia, de 100</p>
      <p class="frase" style="text-align:left;margin:18px 0">${esc(d.frase)}</p>
      ${nt < 100 ? `<p class="small mute" style="text-align:left">Você pode voltar a este dia quando quiser e completar o que faltou. A nota sobe junto.</p>` : ''}
      <div class="actions"><button class="pillbtn full" id="okc">${n === 21 && novoDia ? 'Ver a minha evolução' : 'Voltar ao painel'}</button>${S.done[n] && !novoDia ? '<button class="pillbtn ghost full" id="reabrir">Marcar como não concluído</button>' : ''}</div></div>`,
      s => { s.querySelector('#okc').onclick = () => { fechar(); ir(n === 21 && novoDia ? 'evolucao' : 'hoje'); }; const r = s.querySelector('#reabrir'); if (r) r.onclick = () => { delete S.done[n]; salvar(); fechar(); render(); }; });
  };
};

/* Hábitos */
TELAS.habitos = () => {
  const at = diaAtual(); const ds = []; for (let n = 2; n <= 21; n++) ds.push(n);
  const soma = k => ds.filter(n => n <= at).reduce((s, n) => s + num((S.h[n] || {})[k]), 0);
  const noites = ds.filter(n => (S.h[n] || {}).so).length;
  const seq = k => { let best = 0, cur = 0; for (const n of ds) { if (n > at) break; if (pontosHab(n, k) >= 1) { cur++; best = Math.max(best, cur); } else if (n < at) cur = 0; } return best; };
  const sel = V.hSel, hab = HAB.find(x => x.k === sel);
  const W = 640, Hh = 220, bw = W / 20;
  const maxv = Math.max(1, ...ds.map(n => DIA(n).meta ? (sel === 'so' ? 1 : HAB.find(x => x.k === sel).meta(DIA(n).meta)) : 0), ...ds.map(n => sel === 'so' ? ((S.h[n] || {}).so ? 1 : 0) : num((S.h[n] || {})[sel])));
  const y = v => Hh - 24 - (v / maxv) * (Hh - 46);
  let bars = '', metaL = '';
  ds.forEach((n, i) => {
    const v = sel === 'so' ? ((S.h[n] || {}).so ? 1 : 0) : num((S.h[n] || {})[sel]); const mt = sel === 'so' ? 1 : hab.meta(DIA(n).meta);
    const x = i * bw + 5, ok = v >= mt && v > 0;
    bars += `<rect x="${x}" y="${y(v)}" width="${bw - 10}" height="${Math.max(0, Hh - 24 - y(v))}" rx="6" fill="${ok ? 'url(#gg)' : n <= at ? 'light-dark(#dcc9a6,rgba(242,194,48,.3))' : 'var(--track)'}"/>`;
    metaL += `<line x1="${x - 3}" x2="${x + bw - 7}" y1="${y(mt)}" y2="${y(mt)}" stroke="light-dark(#15202f,#fff)" stroke-width="2" stroke-linecap="round" opacity=".55"/>`;
    bars += `<text x="${x + (bw - 10) / 2}" y="${Hh - 6}" font-size="11" text-anchor="middle" fill="var(--mute)">${n}</text>`;
  });
  return `<section class="hero"><div class="eyebrow">Do Dia 2 ao Dia 21</div><h1>Hábitos</h1><p class="sub">Pouco, todos os dias, mesmo sem aplauso.</p></section>
  <div class="stats">
    <section class="card stat"><div class="k">Leitura</div><div class="v">${soma('le')}</div><div class="u">páginas lidas · sequência ${seq('le')}</div></section>
    <section class="card stat"><div class="k">Interioridade</div><div class="v">${soma('in')}</div><div class="u">minutos · sequência ${seq('in')}</div></section>
    <section class="card stat"><div class="k">Atividade física</div><div class="v">${soma('at')}</div><div class="u">minutos · sequência ${seq('at')}</div></section>
    <section class="card stat"><div class="k">Sono</div><div class="v">${noites}</div><div class="u">noites cumpridas · sequência ${seq('so')}</div></section>
  </div>
  <section class="card" style="margin-top:14px"><div class="row sp" style="flex-wrap:wrap;gap:10px"><h3>Dia a dia</h3><div class="seg">${HAB.map(x => `<button data-hsel="${x.k}" class="${x.k === sel ? 'on' : ''}">${x.n.split(' ')[0]}</button>`).join('')}</div></div>
    <div class="chart" style="margin-top:12px"><svg viewBox="0 0 ${W} ${Hh}" role="img" aria-label="${esc(hab.n)} por dia, com a meta de cada dia">${bars}${sel === 'so' ? '' : metaL}</svg></div>
    <p class="small mute">${sel === 'so' ? 'Barra cheia: sono cumprido.' : 'O traço mostra a meta de cada dia. Barra dourada: meta cumprida.'}</p></section>
  <section class="card" style="margin-top:14px"><h3>Mapa de constância</h3>
    <div class="heat"><span></span>${ds.map(n => `<span class="dh">${n === 2 || n % 5 === 0 || n === 21 ? n : ''}</span>`).join('')}
    ${[...HAB.map(x => [x.k, x.n.split(' ')[0]]), ['rel', 'Relacional']].map(([k, t]) => `<span class="hl">${t}</span>${ds.map(n => { let f = 0; if (k === 'rel') { const r = (S.h[n] || {}).r || {}; f = RELS.filter(([q]) => r[q]).length / 3; } else f = pontosHab(n, k); return `<i title="Dia ${n}" style="${f > 0 ? `background:rgba(196,144,42,${.2 + f * .8})` : ''}"></i>`; }).join('')}`).join('')}
    </div></section>`;
};
LIGAR.habitos = el => el.querySelectorAll('[data-hsel]').forEach(b => b.onclick = () => { V.hSel = b.dataset.hsel; render(); });

/* Evolução */
const MAP14 = {'Saúde física': 9, 'Sono': 13, 'Alimentação': 10, 'Saúde mental/emocional': 8, 'Espiritualidade/interioridade': 3, 'Vida profissional': 1, 'Finanças': 11, 'Relacionamentos': 4, 'Organização/ambiente': 12, 'Lazer e hobbies': 7, 'Servir/contribuir': 14};
const CURTO = ['Profissional', 'Intelectual', 'Espiritualidade', 'Amoroso', 'Família', 'Social', 'Lazer', 'Mente', 'Corpo', 'Alimentação', 'Finanças', 'Ambiente', 'Sono', 'Servir', 'Propósito'];
TELAS.evolucao = () => {
  const mci = MCI(), v1 = mci.map(b => preenchido(b.id) ? num(S.f[b.id]) : null);
  const d14 = DIA(14).b.filter(b => b.t === 'nota');
  const v14 = mci.map(() => null); d14.forEach(b => { const i = MAP14[b.x]; if (i && preenchido(b.id)) v14[i - 1] = num(S.f[b.id]); });
  const tem1 = v1.some(v => v != null), tem14 = v14.some(v => v != null);
  const ids = []; for (let n = 1; n <= 21; n++) DIA(n).b.filter(b => b.t === 'id').forEach(b => { if (preenchido(b.id)) { const blank = b.x.includes('___'); ids.push({n, t: blank ? b.x.replace('___', String(S.f[b.id]).trim()).replace(/\s+\./, '.') : b.x}); } });
  const rmv = DIA(12).b.filter(b => b.t === 'num'), cont = DIA(19).b.filter(b => b.t === 'num');
  const mostraNums = arr => arr.filter(b => preenchido(b.id)).map(b => `<div class="cmp"><span class="a">${esc(b.x)}</span><span class="d">${esc(S.f[b.id])} ${esc(b.u)}</span></div>`).join('');
  const energia = DIA(3).b.filter(b => b.t === 'nota');
  return `<section class="hero"><div class="eyebrow">O que os 21 dias estão mudando</div><h1>Evolução</h1><p class="sub">${Object.keys(S.done).length} dias concluídos · melhor sequência <b>${sequencia()}</b> · média <b>${media()}</b></p></section>
  <div class="grid dash"><div class="col">
    <section class="card"><h3>Mapa de Clareza Integral</h3>
      ${tem1 ? `<div class="radar">${radar([{v: v1, fill: 'rgba(196,144,42,.22)', stroke: '#c4902a'}, ...(tem14 ? [{v: v14.map((v, i) => v ?? v1[i]), fill: 'rgba(13,42,82,.10)', stroke: 'light-dark(#0d2a52,#ffffff)'}] : [])], CURTO)}</div>
      <div class="row small" style="gap:16px;justify-content:center"><span class="row" style="gap:6px"><i style="width:12px;height:12px;border-radius:4px;background:#c4902a;display:inline-block"></i>Dia 1</span>${tem14 ? '<span class="row" style="gap:6px"><i style="width:12px;height:12px;border-radius:4px;background:light-dark(#0d2a52,#fff);display:inline-block"></i>Dia 14</span>' : ''}</div>`
      : `<p class="empty">As notas do Dia 1 formam o seu mapa. <button class="pillbtn sm" data-abrir="1" style="margin-top:10px">Abrir o Dia 1</button></p>`}
    </section>
    ${tem1 && tem14 ? `<section class="card"><h3>Dia 1 e Dia 14, lado a lado</h3><div style="margin-top:8px">${d14.map(b => { const i = MAP14[b.x]; const a = v1[i - 1], z = preenchido(b.id) ? num(S.f[b.id]) : null; if (a == null || z == null) return ''; const dd = z - a; return `<div class="cmp"><span class="a">${esc(b.x)}</span><span class="d ${dd > 0 ? 'up' : dd < 0 ? 'dn' : ''}">${a} → ${z}${dd ? ' (' + (dd > 0 ? '+' : '') + dd + ')' : ''}</span><span class="bars2"><i style="width:${a * 10}%;background:#c4902a;opacity:.55"></i><i style="width:${z * 10}%;background:linear-gradient(90deg,#f2c230,#c4902a)"></i></span></div>`; }).join('')}</div></section>` : ''}
    ${energia.some(b => preenchido(b.id)) ? `<section class="card"><h3>Sua energia ao longo do dia (Dia 3)</h3><div class="cbars" style="height:140px">${energia.map(b => { const v = preenchido(b.id) ? num(S.f[b.id]) : 0; return `<div class="c"><b>${v}</b><i style="height:${v * 9 + 6}px"></i><span>${esc(b.x.split(':')[0])}</span></div>`; }).join('')}</div></section>` : ''}
  </div><div class="col">
    <section class="card"><h3>Quem estou me tornando</h3>${ids.length ? `<ul class="idlist">${ids.map(i => `<li><small>Dia ${i.n}</small>${esc(i.t)}</li>`).join('')}</ul>` : '<p class="empty" style="margin-top:8px">Cada frase de identidade que você assume ou completa aparece aqui.</p>'}</section>
    ${mostraNums(rmv) ? `<section class="card"><h3>Sua rotina mínima viável (Dia 12)</h3><div style="margin-top:6px">${mostraNums(rmv)}</div></section>` : ''}
    ${mostraNums(cont) ? `<section class="card"><h3>Hábitos inegociáveis para os próximos 30 dias (Dia 19)</h3><div style="margin-top:6px">${mostraNums(cont)}</div></section>` : ''}
  </div></div>`;
};
LIGAR.evolucao = el => el.querySelectorAll('[data-abrir]').forEach(b => b.onclick = () => { V.volta = 'evolucao'; ir('dia', Number(b.dataset.abrir)); });

/* ---------- Ajustes ---------- */
function ajustes() {
  sheet(`<h3>Ajustes</h3>
    ${L.ok ? `<div class="grp"><label>Sua licença</label><p class="small">Licença de <b>${esc(L.nome || L.email)}</b>${L.nome ? ' · ' + esc(L.email) : ''}. Vale para ${LICENCA.aparelhos} aparelhos.</p></div>` : ''}
    <div class="grp"><label for="anome">Como você quer ser chamado</label><input class="i" id="anome" value="${esc(S.nome)}"></div>
    <div class="grp"><label for="aini">Data de início do desafio</label><input class="i" type="date" id="aini" value="${esc(S.inicio || hoje())}" style="max-width:220px"><p class="small mute" style="margin-top:6px">Cada dia libera um dia depois do outro, a partir desta data.</p></div>
    <div class="grp"><label>Aparência</label><div class="seg">${[['auto', 'Automática'], ['light', 'Clara'], ['dark', 'Escura']].map(([k, t]) => `<button data-tema="${k}" class="${S.tema === k ? 'on' : ''}">${t}</button>`).join('')}</div></div>
    ${LICENCA.url ? '' : `<div class="grp"><label>Modo de revisão</label><label class="row small" style="gap:10px"><input type="checkbox" id="alib" ${S.liberarTudo ? 'checked' : ''} style="width:22px;height:22px"> Liberar todos os dias do desafio</label></div>`}
    <div class="grp"><label>Cópia de segurança</label><p class="small mute" style="margin-bottom:8px">Suas respostas ficam só neste aparelho. Guarde uma cópia ou leve para outro aparelho.</p><div class="row" style="flex-wrap:wrap"><button class="pillbtn ghost sm" id="aexp">Baixar cópia</button><label class="pillbtn ghost sm" style="cursor:pointer">Restaurar cópia<input type="file" id="aimp" accept="application/json" hidden></label></div></div>
    <div class="actions"><button class="pillbtn" id="aok">Salvar</button><a class="pillbtn ghost" href="${LICENCA.suporte}" target="_blank" rel="noopener">Suporte</a></div>
    <div class="actions">${L.ok ? '<button class="pillbtn ghost sm" id="adesat">Desativar neste aparelho</button>' : ''}<button class="pillbtn ghost sm" id="azero" style="color:#c0532e">Apagar minhas respostas</button></div>`,
  s => {
    s.querySelectorAll('[data-tema]').forEach(b => b.onclick = () => { S.tema = b.dataset.tema; salvar(); aplicarTema(); s.querySelectorAll('[data-tema]').forEach(x => x.classList.toggle('on', x === b)); });
    s.querySelector('#aok').onclick = () => { S.nome = s.querySelector('#anome').value.trim(); const v = s.querySelector('#aini').value; if (v) S.inicio = v; const lb = s.querySelector('#alib'); if (lb) S.liberarTudo = lb.checked; salvar(); fechar(); render(); toast('Ajustes salvos'); };
    s.querySelector('#aexp').onclick = () => { const b = new Blob([JSON.stringify(S)], {type: 'application/json'}); const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'desafio-21-dias-copia-' + hoje() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); };
    s.querySelector('#aimp').onchange = e => { const f = e.target.files[0]; if (!f) return; f.text().then(t => { try { const d = JSON.parse(t); if (!d || typeof d !== 'object' || !d.f) throw 0; S = Object.assign(novo(), d, {ativo: true, demo: false}); salvar(); fechar(); render(); toast('Cópia restaurada'); } catch (x) { toast('Arquivo inválido'); } }); };
    const dz = s.querySelector('#azero'); dz.onclick = () => { if (!dz.dataset.c) { dz.dataset.c = 1; dz.textContent = 'Toque de novo para apagar tudo'; return; } const keep = {ativo: S.ativo, nome: S.nome, tema: S.tema}; S = Object.assign(novo(), keep, {inicio: hoje()}); salvar(); fechar(); ir('hoje'); toast('Respostas apagadas'); };
    const ds = s.querySelector('#adesat'); if (ds) ds.onclick = async () => {
      if (!ds.dataset.c) { ds.dataset.c = 1; ds.textContent = 'Toque de novo para desativar'; return; }
      if (LICENCA.url) { try { await chamarLicenca({acao: 'liberar', email: L.email, cpf: L.cpf}); } catch (e) { toast('Sem conexão. Tente com internet.'); return; } }
      L = {}; salvarL(); S.ativo = false; salvar(); fechar(); render();
    };
  });
}

/* ---------- Ativação ---------- */
function telaAtivacao() {
  return `<div class="welcome"><div class="box"><img class="cover" src="img/capa.jpg" alt="Capa do livro Desafio 21 Dias, de Kleber Fernandes">
    <h1>Desafio <span>21</span> Dias</h1>
    <p class="lead">Seu acompanhamento diário, com as tarefas, os hábitos e a sua evolução num só lugar. Entre com o e-mail e o CPF usados na compra.</p>
    <form id="fa"><input class="i" id="em" type="email" autocomplete="email" placeholder="Seu e-mail" aria-label="E-mail da compra">
      <input class="i" id="cpf" inputmode="numeric" autocomplete="off" placeholder="Seu CPF" aria-label="CPF da compra">
      <div class="err" id="erro">${L.msg ? esc(L.msg) : ''}</div>
      <button class="pillbtn gold full" id="at">Ativar</button>
      <button type="button" class="pillbtn ghost full" id="demo">Ver com dados de exemplo</button>
      <p class="note">A licença vale para ${LICENCA.aparelhos} aparelhos. Suas respostas ficam só no seu aparelho.</p>
      ${LICENCA.url ? '' : '<p class="note">Prévia: a ativação aceita qualquer CPF válido.</p>'}
      <p class="note"><a href="${LICENCA.suporte}" target="_blank" rel="noopener">Precisa de ajuda? Fale com o suporte</a></p></form></div></div>`;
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
    S.ativo = true; S.demo = false; if (!S.inicio) S.inicio = hoje(); if (!S.nome && nome) S.nome = capNome(nome); salvar(); ir('hoje');
    sheet(`<h3>Bem-vindo ao Desafio</h3>${nome ? `<p class="small mute">Licença de ${esc(nome)}</p>` : ''}
      <div class="grp"><label for="nm">Como você quer ser chamado?</label><input class="i" id="nm" placeholder="Seu primeiro nome" value="${esc(S.nome)}"></div>
      <div class="grp"><label>Quando você começa?</label><div class="seg"><button data-ini="0" class="on">Hoje</button><button data-ini="1">Amanhã</button></div></div>
      <p class="small mute">Um dia por vez. O Dia 1 é de clareza: você não executa nada, só enxerga a sua vida como ela está.</p>
      <div class="actions"><button class="pillbtn full" id="ok">Começar</button></div>`, el => {
      let add = 0; el.querySelectorAll('[data-ini]').forEach(b => b.onclick = () => { add = Number(b.dataset.ini); el.querySelectorAll('[data-ini]').forEach(x => x.classList.toggle('on', x === b)); });
      el.querySelector('#ok').onclick = () => { S.nome = el.querySelector('#nm').value.trim(); S.inicio = addDays(hoje(), add); salvar(); fechar(); V.volta = 'hoje'; ir('inicio'); };
    });
  };
  $('#demo').onclick = () => { carregarExemplo(); ir('hoje'); toast('Você está vendo dados de exemplo'); };
}

/* ---------- Dados de exemplo (não são salvos) ---------- */
function carregarExemplo() {
  S = novo(); S.ativo = true; S.demo = true; S.nome = 'Ana'; S.inicio = addDays(hoje(), -14);
  const rnd = (a, b, s) => { const x = Math.sin(s * 9301 + 49297) * 233280; return a + Math.floor((x - Math.floor(x)) * (b - a + 1)); };
  S.comp = {leHora: '21:30', inForma: 'Gratidão consciente', atTipo: 'Caminhada', soNovo: '22:45'};
  const txt = ['Percebi que começo o dia reagindo às mensagens.', 'Preciso proteger a primeira hora da manhã.', 'Hoje consegui fazer o que combinei comigo.', 'Menos celular à noite, mais presença em casa.', 'Defini três prioridades e cumpri duas.'];
  for (let n = 1; n <= 15; n++) {
    const d = DIA(n);
    d.b.forEach((b, i) => {
      if (!b.id) return; const s = n * 100 + i; if (n === 15 && i % 3) return; if (rnd(0, 9, s) < 2) return;
      if (b.t === 'nota') S.f[b.id] = n === 1 ? [4, 6, 5, 7, 8, 5, 3, 4, 4, 5, 4, 6, 5, 6, 6][MCI().indexOf(b)] ?? 5 : n === 14 ? rnd(5, 8, s) : rnd(4, 8, s);
      else if (b.t === 'choice') S.f[b.id] = b.o[0];
      else if (b.t === 'task') S.f[b.id] = true;
      else if (b.t === 'id') S.f[b.id] = b.x.includes('___') ? 'o dia está corrido' : true;
      else if (b.t === 'num') S.f[b.id] = b.u === 'R$' ? String(rnd(8, 60, s) * 100) : /hora|^h$/.test(b.u) ? String(rnd(2, 6, s)) : String(rnd(3, 12, s));
      else if (b.t === 'data') S.f[b.id] = hoje();
      else S.f[b.id] = txt[s % txt.length];
    });
    if (d.meta) { const m = d.meta, f = n === 15 ? .5 : rnd(70, 100, n) / 100; S.h[n] = {le: Math.round(m.leitura * (rnd(0, 9, n + 1) > 1 ? 1 : f)), in: Math.round(m.inter * (rnd(0, 9, n + 2) > 2 ? 1 : f)), at: Math.round(m.ativ * (rnd(0, 9, n + 3) > 2 ? 1 : f) / 5) * 5, so: rnd(0, 9, n + 4) > 2 ? 1 : 0, r: {am: rnd(0, 9, n + 5) > 2 ? 1 : 0, fa: 1, so: rnd(0, 9, n + 6) > 4 ? 1 : 0}}; }
    if (n < 15) { S.done[n] = addDays(S.inicio, n - 1); S.f['ler.' + n] = true; }
  }
  S.f.inicioVisto = true;
  criticas().forEach(a => ['a', 'b', 'c'].forEach(x => S.f['crit.' + a.id + '.' + x] = txt[x.charCodeAt(0) % txt.length]));
}

/* ---------- Início ---------- */
render();
conferirLicenca();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.ativo && V.tela === 'hoje') render(); });
}
