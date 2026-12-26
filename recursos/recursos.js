/* Ferramentas de Alta Performance Produtivamente: funções compartilhadas.
   CONFIG.ENDPOINT recebe o endereço do Apps Script (planilha de leads) depois que ele for publicado.
   Enquanto estiver vazio, as páginas funcionam normalmente, só não guardam os dados. */
(function (root) {
  var CONFIG = {
    ENDPOINT: 'https://script.google.com/macros/s/AKfycbyXYyE2sQwxnwqfUJd_fgwcqcyXuc8goV39MjPZfBCSjVFOzUEqoHr7ZBNJ2IbwLo1r/exec',                       // URL do app da web do Apps Script (termina em /exec)
    WHATSAPP: '5584994174808',          // WhatsApp do Kleber (mesmo número dos botões do site)
    SITE: 'https://eusouprodutivamente.com.br',
    INSTAGRAM: '@eusouprodutivamente'
  };

  /* ---------------- utilidades ---------------- */
  function digits(s) { return String(s || '').replace(/\D+/g, ''); }
  function firstName(n) { return String(n || '').trim().split(/\s+/)[0] || ''; }
  function cap(s) { return String(s || '').trim().replace(/\s+/g, ' ').toLowerCase().split(' ').map(function (w, i) { return (i > 0 && /^(da|de|do|das|dos|e)$/.test(w)) ? w : w.charAt(0).toUpperCase() + w.slice(1); }).join(' '); }
  function origem() {
    try {
      var q = new URLSearchParams(root.location.search);
      return (q.get('origem') || q.get('utm_source') || 'direto').slice(0, 60);
    } catch (e) { return 'direto'; }
  }
  function waLink(text, number) {
    return 'https://wa.me/' + (number || CONFIG.WHATSAPP) + '?text=' + encodeURIComponent(text);
  }
  function hoje() {
    var d = new Date();
    return String(d.getDate()).padStart(2, '0') + '/' + String(d.getMonth() + 1).padStart(2, '0') + '/' + d.getFullYear();
  }
  function maskPhone(el) {
    el.addEventListener('input', function () {
      var v = digits(el.value).slice(0, 11), o = v;
      if (v.length > 2) o = '(' + v.slice(0, 2) + ') ' + v.slice(2);
      if (v.length > 7) o = '(' + v.slice(0, 2) + ') ' + v.slice(2, 7) + '-' + v.slice(7);
      el.value = o;
    });
  }

  /* ---------------- formulário de lead ---------------- */
  function readLead(form) {
    var f = form.elements;
    return {
      nome: cap(f.nome.value),
      whatsapp: digits(f.whatsapp.value),
      email: String(f.email.value || '').trim().toLowerCase(),
      ocupacao: f.ocupacao ? f.ocupacao.value : '',
      consentimento: !!(f.consent && f.consent.checked),
      hp: f.empresa_site ? f.empresa_site.value : ''
    };
  }
  function validateLead(l) {
    if (l.nome.length < 3) return 'Escreva o seu nome.';
    if (l.whatsapp.length < 10 || l.whatsapp.length > 13) return 'Confira o WhatsApp, com DDD.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(l.email)) return 'Confira o e-mail.';
    if (!l.consentimento) return 'Para receber o material, marque a caixa de autorização.';
    return '';
  }
  var started = Date.now();
  /* Envia para a planilha. Usa text/plain para o Apps Script aceitar sem bloqueio de CORS. */
  function sendLead(payload) {
    payload.origem = payload.origem || origem();
    payload.pagina = root.location ? root.location.pathname : '';
    payload.tempo_ms = Date.now() - started;
    if (!CONFIG.ENDPOINT) return Promise.resolve({ ok: false, semEndpoint: true });
    return fetch(CONFIG.ENDPOINT, {
      method: 'POST', mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).then(function () { return { ok: true }; }, function () { return { ok: false }; });
  }

  function loadImage(url) {
    return fetch(url).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) {
      return new Promise(function (res) { var fr = new FileReader(); fr.onload = function () { res(fr.result); }; fr.readAsDataURL(b); });
    }).catch(function () { return null; });
  }

  /* ---------------- kit de PDF (jsPDF, A4 em mm) ---------------- */
  var C = { black: [10, 10, 10], gold: [201, 168, 76], gold2: [212, 175, 55], ink: [28, 27, 25], mute: [105, 100, 92], panel: [246, 243, 236], line: [226, 218, 200], white: [255, 255, 255] };

  function Kit(doc, opts) {
    opts = opts || {};
    var W = 210, H = 297, M = 18, BOTTOM = H - 18;
    var k = { doc: doc, W: W, H: H, M: M, y: M, C: C, logo: opts.logo || null, title: opts.title || '' };
    function col(c) { return c || C.ink; }

    k.cover = function (kicker, title, subtitle) {
      doc.setFillColor.apply(doc, C.black); doc.rect(0, 0, W, 52, 'F');
      doc.setFillColor.apply(doc, C.gold); doc.rect(0, 52, W, 1.2, 'F');
      if (k.logo) { try { doc.addImage(k.logo, 'PNG', M, 10, 52, 19); } catch (e) {} }
      else { doc.setFont('helvetica', 'bold'); doc.setFontSize(16); doc.setTextColor.apply(doc, C.white); doc.text('PRODUTIVAMENTE', M, 22); }
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor.apply(doc, C.gold);
      doc.text(kicker.toUpperCase(), W - M, 15, { align: 'right' });
      doc.setFontSize(19); doc.setTextColor.apply(doc, C.white);
      var tl = doc.splitTextToSize(title, 105);
      doc.text(tl, W - M, 24, { align: 'right', baseline: 'top' });
      if (subtitle) {
        doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(210, 205, 195);
        doc.text(subtitle, W - M, 25 + tl.length * 7.4, { align: 'right', baseline: 'top' });
      }
      k.y = 64;
    };
    k.newPage = function () {
      doc.addPage();
      doc.setFillColor.apply(doc, C.black); doc.rect(0, 0, W, 13, 'F');
      doc.setFillColor.apply(doc, C.gold); doc.rect(0, 13, W, 0.6, 'F');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor.apply(doc, C.gold);
      doc.text('PRODUTIVAMENTE', M, 8.2, { charSpace: 0.8 });
      doc.setFont('helvetica', 'normal'); doc.setTextColor(210, 205, 195);
      doc.text(k.title, W - M, 8.2, { align: 'right' });
      k.y = 24;
    };
    k.need = function (h) { if (k.y + h > BOTTOM) k.newPage(); };
    k.gap = function (h) { k.y += (h == null ? 4 : h); };

    k.text = function (t, o) {
      o = o || {};
      var size = o.size || 10.5, lh = o.lh || 1.45, x = o.x == null ? M : o.x, w = o.w || (W - M - x);
      doc.setFont('helvetica', o.style || 'normal'); doc.setFontSize(size); doc.setTextColor.apply(doc, col(o.color));
      var lines = doc.splitTextToSize(String(t), w), step = size * 0.3528 * lh;
      for (var i = 0; i < lines.length; i++) {
        k.need(step);
        doc.text(lines[i], o.align === 'center' ? x + w / 2 : x, k.y, { baseline: 'top', align: o.align || 'left' });
        k.y += step;
      }
      k.y += (o.after == null ? 2 : o.after);
    };
    k.kicker = function (t) {
      k.need(16);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor.apply(doc, C.gold);
      doc.text(String(t).toUpperCase(), M, k.y, { baseline: 'top', charSpace: 0.7 });
      k.y += 5;
    };
    k.h2 = function (t, kicker) {
      k.need(24);
      if (kicker) k.kicker(kicker);
      k.text(t, { size: 15, style: 'bold', after: 1.5 });
      doc.setDrawColor.apply(doc, C.gold); doc.setLineWidth(0.6); doc.line(M, k.y, M + 18, k.y);
      k.y += 4;
    };
    k.bullets = function (items, o) {
      o = o || {};
      for (var i = 0; i < items.length; i++) {
        var size = o.size || 10.3;
        doc.setFontSize(size);
        var lines = doc.splitTextToSize(String(items[i]), W - 2 * M - 6);
        k.need(lines.length * size * 0.3528 * 1.45 + 1);
        doc.setFillColor.apply(doc, o.dot || C.gold); doc.circle(M + 1.3, k.y + 1.9, 0.9, 'F');
        k.text(items[i], { x: M + 6, size: size, after: 1.2, color: o.color });
      }
      k.y += 1.5;
    };
    k.bar = function (label, value, o) {
      o = o || {};
      k.need(12);
      var x = M, w = W - 2 * M;
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9.8); doc.setTextColor.apply(doc, C.ink);
      doc.text(label, x, k.y, { baseline: 'top' });
      doc.setTextColor.apply(doc, C.mute); doc.setFont('helvetica', 'normal');
      doc.text(o.right != null ? o.right : (Math.round(value) + '%'), x + w, k.y, { baseline: 'top', align: 'right' });
      k.y += 5;
      doc.setFillColor(236, 231, 220); doc.roundedRect(x, k.y, w, 3.2, 1.6, 1.6, 'F');
      var vw = Math.max(1.5, w * Math.max(0, Math.min(100, value)) / 100);
      doc.setFillColor.apply(doc, o.color || C.gold); doc.roundedRect(x, k.y, vw, 3.2, 1.6, 1.6, 'F');
      k.y += 7;
    };
    /* caixa com fundo claro: desenha o fundo depois de medir a altura */
    k.panel = function (fn, o) {
      o = o || {};
      var startPage = doc.getNumberOfPages(), y0 = k.y;
      k.y += 5; var oldM = M;
      fn();
      k.y += 3;
      var endPage = doc.getNumberOfPages();
      if (endPage === startPage) {
        // fundo atrás do conteúdo: jsPDF não tem camadas, então redesenhamos por cima com transparência baixa
        doc.saveGraphicsState && doc.saveGraphicsState();
        if (doc.GState) doc.setGState(new doc.GState({ opacity: 0.13 }));
        doc.setFillColor.apply(doc, o.fill || C.gold); doc.roundedRect(M - 4, y0, W - 2 * M + 8, k.y - y0, 2.5, 2.5, 'F');
        doc.restoreGraphicsState && doc.restoreGraphicsState();
        doc.setFillColor.apply(doc, C.gold); doc.rect(M - 4, y0, 1.2, k.y - y0, 'F');
      }
      k.y += 4;
    };
    k.link = function (label, url, o) {
      o = o || {};
      k.need(9);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(o.size || 10.5); doc.setTextColor.apply(doc, o.color || [150, 118, 30]);
      doc.textWithLink(label, o.x == null ? M : o.x, k.y, { url: url, baseline: 'top' });
      k.y += 6.5;
    };
    k.cta = function (title, body, label, url) {
      var h = 36;
      k.need(h + 4);
      doc.setFillColor.apply(doc, C.black); doc.roundedRect(M - 4, k.y, W - 2 * M + 8, h, 3, 3, 'F');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(12.5); doc.setTextColor.apply(doc, C.gold);
      doc.text(title, M + 3, k.y + 6, { baseline: 'top' });
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9.6); doc.setTextColor(225, 220, 210);
      var bl = doc.splitTextToSize(body, W - 2 * M - 6).slice(0, 3);
      doc.text(bl, M + 3, k.y + 13, { baseline: 'top', lineHeightFactor: 1.35 });
      doc.setFillColor.apply(doc, C.gold); doc.roundedRect(M + 3, k.y + h - 10, doc.getTextWidth(label) * 1.12 + 10, 7, 2, 2, 'F');
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9.6); doc.setTextColor(17, 17, 17);
      doc.textWithLink(label, M + 8, k.y + h - 8.6, { url: url, baseline: 'top' });
      k.y += h + 6;
    };
    k.footers = function (desde) {
      var n = doc.getNumberOfPages();
      for (var i = (desde || 1); i <= n; i++) {
        doc.setPage(i);
        doc.setDrawColor.apply(doc, C.line); doc.setLineWidth(0.3); doc.line(M, H - 12, W - M, H - 12);
        doc.setFont('helvetica', 'normal'); doc.setFontSize(7.8); doc.setTextColor.apply(doc, C.mute);
        doc.text('Produtivamente · eusouprodutivamente.com.br · ' + CONFIG.INSTAGRAM, M, H - 8);
        doc.text('Página ' + i + ' de ' + n, W - M, H - 8, { align: 'right' });
      }
    };
    return k;
  }

  function newDoc() {
    var J = (root.jspdf && root.jspdf.jsPDF) || root.jsPDF;
    var doc = new J({ unit: 'mm', format: 'a4', compress: true });
    return doc;
  }


  /* ---------------- marcação do formulário (igual nas três páginas) ---------------- */
  function leadFormHTML(botao) {
    return '' +
      '<form class="lead-form" novalidate>' +
      '<div class="f"><label for="lf-nome">Nome</label><input id="lf-nome" name="nome" autocomplete="name" required></div>' +
      '<div class="f"><label for="lf-wa">WhatsApp com DDD</label><input id="lf-wa" name="whatsapp" inputmode="tel" autocomplete="tel" placeholder="(84) 99999-9999" required></div>' +
      '<div class="f"><label for="lf-email">E-mail</label><input id="lf-email" name="email" type="email" autocomplete="email" required></div>' +
      '<div class="f"><label for="lf-oc">O que você faz hoje? <span class="small">(opcional)</span></label><select id="lf-oc" name="ocupacao">' +
      '<option value="">Escolha</option><option>Empresário ou dono de negócio</option><option>Profissional liberal</option><option>Servidor público</option><option>Funcionário de empresa</option><option>Estudante</option><option>Outro</option></select></div>' +
      '<div class="hp" aria-hidden="true"><label>Não preencha<input name="empresa_site" tabindex="-1" autocomplete="off"></label></div>' +
      '<label class="consent"><input type="checkbox" name="consent"> <span>Autorizo a Produtivamente a usar estes dados para me enviar este material e conteúdos sobre produtividade por WhatsApp e e-mail. Posso pedir para sair a qualquer momento. <a href="../privacidade/" target="_blank" rel="noopener">Como cuidamos dos seus dados</a>.</span></label>' +
      '<div class="msg" role="alert"></div>' +
      '<button class="btn block" type="submit">' + botao + '</button>' +
      '</form>';
  }
  /* Liga o formulário: valida, mostra erro e chama onOk(lead) */
  function bindLeadForm(form, onOk) {
    maskPhone(form.elements.whatsapp);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var lead = readLead(form), err = validateLead(lead), msg = form.querySelector('.msg'), btn = form.querySelector('button[type=submit]');
      msg.textContent = err;
      if (err) return;
      if (lead.hp) return; // robô
      btn.disabled = true; var old = btn.innerHTML; btn.innerHTML = '<span class="spin"></span> Preparando...';
      Promise.resolve(onOk(lead)).catch(function (e) { msg.textContent = 'Algo deu errado. Tente de novo.'; if (root.console) console.error(e); })
        .then(function () { btn.disabled = false; btn.innerHTML = old; });
    });
  }
  function pdfBase64(doc) { var s = doc.output('datauristring'); return s.slice(s.indexOf(',') + 1); }
  function baixar(doc, nome) { doc.save(nome); }

  root.RECURSOS = {
    CONFIG: CONFIG, digits: digits, firstName: firstName, origem: origem, waLink: waLink, hoje: hoje,
    maskPhone: maskPhone, readLead: readLead, validateLead: validateLead, sendLead: sendLead,
    loadImage: loadImage, Kit: Kit, newDoc: newDoc, COLORS: C,
    leadFormHTML: leadFormHTML, bindLeadForm: bindLeadForm, pdfBase64: pdfBase64, baixar: baixar
  };
})(typeof window !== 'undefined' ? window : globalThis);
