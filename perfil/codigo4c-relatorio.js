/* Código 4C · Produtivamente · montagem do relatório em PDF (jsPDF) */
(function (root) {
  var RECONHECER = {
    A: 'Fala rápido e direto, decide na hora, gosta de desafio e fica impaciente com rodeios.',
    B: 'Fala com entusiasmo, conta histórias, faz amizade fácil e se anima com novidades.',
    C: 'Escuta mais do que fala, é calmo e prestativo e prefere o que já conhece.',
    D: 'Faz perguntas, pede dados, é organizado e cuidadoso e prefere a mensagem escrita.'
  };
  var SEGUNDO = {
    A: 'Ela dá firmeza, iniciativa e senso de urgência ao seu jeito de agir. Quando a situação pede, você assume a frente e decide.',
    B: 'Ela traz leveza, persuasão e facilidade com pessoas. Você consegue envolver os outros no que está fazendo.',
    C: 'Ela traz paciência, escuta e constância. Você sustenta o ritmo e cuida das relações no caminho.',
    D: 'Ela traz método, cuidado e senso de qualidade. Você confere, organiza e evita erros que outros deixariam passar.'
  };
  var COMO_LIDAR = {
    A: 'Seja breve, traga a solução e respeite a autonomia.',
    B: 'Seja caloroso, ouça as ideias e confirme os combinados por escrito.',
    C: 'Seja paciente, explique as mudanças e pergunte a opinião.',
    D: 'Seja preciso, traga fatos e dê tempo para analisar.'
  };

  function gerarPDF(lead, res, logo) {
    var I = root.RECURSOS, C4 = root.C4, T = root.C4_TEXTOS[res.principal], E = C4.ESTILOS;
    var doc = I.newDoc(), k = I.Kit(doc, { logo: logo, title: 'Código 4C · ' + lead.nome }), site = I.CONFIG.SITE;
    var W = k.W, M = k.M, P = E[res.principal], S = E[res.segundo];
    doc.setProperties({ title: 'Código 4C - ' + lead.nome, author: 'Kleber Fernandes | Produtivamente' });

    function art(f) { return f === 'D' ? 'o' : 'a'; }
    function secao(kicker, titulo, intro) {
      k.newPage();
      k.kicker(kicker);
      k.text(titulo, { size: 22, style: 'bold', after: 2 });
      doc.setDrawColor.apply(doc, k.C.gold); doc.setLineWidth(0.8); doc.line(M, k.y, M + 22, k.y);
      k.y += 6;
      if (intro) k.text(intro, { size: 10.5, color: k.C.mute, lh: 1.5, after: 5 });
    }
    function sub(t) { k.need(18); k.y += 2; k.text(t, { size: 13, style: 'bold', after: 2 }); }
    function para(t) { k.text(t, { size: 10.8, lh: 1.55, after: 3.5 }); }
    function linhas(n) {
      for (var i = 0; i < n; i++) { k.need(9); doc.setDrawColor(215, 208, 192); doc.setLineWidth(0.25); doc.line(M, k.y + 7, W - M, k.y + 7); k.y += 9; }
      k.y += 3;
    }
    function caixas(itens) {
      itens.forEach(function (t) {
        doc.setFontSize(10.5);
        var h = doc.splitTextToSize(t, W - 2 * M - 9).length * 5.2;
        k.need(h + 2);
        doc.setDrawColor(160, 125, 40); doc.setLineWidth(0.4); doc.rect(M, k.y + 0.6, 3.6, 3.6);
        k.text(t, { x: M + 8, size: 10.5, after: 2 });
      });
      k.y += 2;
    }
    function graficoBarras(x, y, w, h, valores, titulo) {
      doc.setFont('helvetica', 'bold'); doc.setFontSize(9.5); doc.setTextColor.apply(doc, k.C.ink);
      doc.text(titulo, x + w / 2, y, { align: 'center' });
      var top = y + 6, base = top + h, bw = w / 4 * 0.56;
      doc.setDrawColor(225, 218, 202); doc.setLineWidth(0.2);
      [0, 25, 50, 75, 100].forEach(function (v) { var yy = base - h * v / 100; doc.line(x, yy, x + w, yy); });
      doc.setDrawColor(200, 190, 170); doc.setLineWidth(0.4); doc.setLineDashPattern([1, 1], 0);
      doc.line(x, base - h / 2, x + w, base - h / 2); doc.setLineDashPattern([], 0);
      C4.ORDEM.forEach(function (f, i) {
        var cx = x + w / 8 + i * w / 4, v = valores[f], bh = Math.max(1, h * v / 100);
        doc.setFillColor.apply(doc, E[f].cor); doc.roundedRect(cx - bw / 2, base - bh, bw, bh, 1, 1, 'F');
        doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor.apply(doc, k.C.ink);
        doc.text(String(v), cx, base - bh - 1.8, { align: 'center' });
        doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor.apply(doc, k.C.mute);
        doc.text(E[f].nome, cx, base + 4.5, { align: 'center' });
      });
    }

    /* ---------- capa ---------- */
    doc.setFillColor(10, 10, 10); doc.rect(0, 0, W, k.H, 'F');
    if (logo) { try { doc.addImage(logo, 'PNG', W / 2 - 36, 34, 72, 26.3); } catch (e) {} }
    doc.setFillColor.apply(doc, k.C.gold); doc.rect(W / 2 - 15, 80, 30, 0.8, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(40); doc.setTextColor(212, 175, 55);
    doc.text('CÓDIGO 4C', W / 2, 104, { align: 'center' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(13); doc.setTextColor(230, 225, 214);
    doc.text('Relatório de Perfil Comportamental', W / 2, 115, { align: 'center' });
    doc.setFontSize(10); doc.setTextColor(170, 164, 152);
    doc.text('Conquista · Conexão · Constância · Critério', W / 2, 123, { align: 'center' });
    doc.setFont('helvetica', 'bold'); doc.setFontSize(24); doc.setTextColor(255, 255, 255);
    doc.text(lead.nome, W / 2, 162, { align: 'center' });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(12); doc.setTextColor(212, 175, 55);
    doc.text(res.titulo + ' · ' + res.subtitulo, W / 2, 172, { align: 'center' });
    doc.setFontSize(9.5); doc.setTextColor(170, 164, 152);
    doc.text('Relatório gerado em ' + I.hoje(), W / 2, 180, { align: 'center' });
    doc.setFontSize(8.5);
    doc.text('Uma ferramenta Produtivamente · Kleber Fernandes', W / 2, k.H - 22, { align: 'center' });
    doc.text('eusouprodutivamente.com.br · @eusouprodutivamente', W / 2, k.H - 17, { align: 'center' });

    /* ---------- antes de começar ---------- */
    secao('Antes de começar', 'Como ler o seu Código 4C',
      'O Código 4C é a ferramenta de perfil comportamental da Produtivamente. Ele mostra como você tende a agir, decidir, se comunicar e trabalhar, e como usar isso a favor da sua produtividade.');
    para('Todo mundo tem os quatro Cs. O que muda é a intensidade de cada um e a combinação entre eles. Não existe perfil melhor ou pior: cada estilo tem forças e pontos de atenção. Quem conhece o próprio código escolhe melhor as batalhas, a forma de se comunicar e as técnicas de produtividade que funcionam de verdade.');
    C4.ORDEM.forEach(function (f) {
      k.need(20);
      doc.setFillColor.apply(doc, E[f].cor); doc.roundedRect(M, k.y + 0.5, 4, 4, 1, 1, 'F');
      k.text(E[f].nome, { x: M + 8, size: 12, style: 'bold', after: 0.5 });
      k.text(E[f].mede + ' ' + E[f].eixo + '.', { x: M + 8, size: 10.2, color: k.C.mute, after: 4 });
    });
    sub('Dois retratos de você');
    para('O relatório traz dois gráficos. O seu estilo natural mostra como você age quando pode ser você mesmo, sem pressão. O seu estilo no trabalho mostra como você tem agido no dia a dia profissional, de acordo com as exigências do seu momento. Quando os dois são muito diferentes, você está gastando energia para se adaptar.');
    sub('Como usar este relatório');
    k.bullets(['Leia com calma e marque o que mais combina com você.', 'Não leve nada como sentença. Use como espelho para reflexão.', 'Escolha uma competência para desenvolver e siga o plano de 21 dias.', 'Volte a ele daqui a seis meses e compare.']);

    /* ---------- resumo ---------- */
    secao('O seu resultado', 'O seu Código 4C');
    k.text(res.titulo, { size: 26, style: 'bold', color: [150, 118, 30], after: 1 });
    k.text(res.subtitulo, { size: 13, style: 'bold', after: 4 });
    para(res.combo.d);
    if (res.equilibrado) k.text('Os seus dois Cs mais fortes ficaram muito próximos. Isso mostra um estilo combinado: você transita entre ' + art(res.principal) + ' ' + P.nome + ' e ' + art(res.segundo) + ' ' + S.nome + ' conforme a situação.', { size: 10.2, color: k.C.mute, after: 4 });
    k.need(86);
    var gy = k.y + 4;
    graficoBarras(M, gy, 80, 58, res.natural, 'O seu estilo natural');
    graficoBarras(W - M - 80, gy, 80, 58, res.trabalho, 'O seu estilo no trabalho');
    k.y = gy + 76;
    k.text('A linha pontilhada marca o meio da escala. Acima dela, o C aparece com força no seu comportamento.', { size: 8.8, color: k.C.mute, after: 6 });
    k.panel(function () {
      k.text('"' + T.frase + '"', { size: 14, style: 'bolditalic', x: M + 2, after: 1 });
      k.text('Kleber Fernandes', { size: 9.5, color: k.C.mute, x: M + 2, after: 0 });
    });

    /* ---------- os quatro Cs ---------- */
    secao('Intensidade', 'Os seus quatro Cs', 'Veja como cada C aparece em você, no estilo natural e no trabalho.');
    C4.ORDEM.forEach(function (f) {
      k.need(40);
      sub(E[f].nome + ' · ' + E[f].eixo);
      k.bar('Natural', res.natural[f], { color: E[f].cor, right: res.natural[f] + ' de 100' });
      k.bar('No trabalho', res.trabalho[f], { color: [190, 182, 166], right: res.trabalho[f] + ' de 100' });
      para(C4.FAIXAS[f][res.faixa[f]]);
    });

    /* ---------- estilo principal ---------- */
    secao('Estilo principal', 'Você é movido ' + (res.principal === 'D' ? 'pelo ' : 'pela ') + P.nome);
    k.text('Palavra-chave: ' + T.chave, { size: 11, style: 'bold', color: [150, 118, 30], after: 4 });
    T.descricao.forEach(para);
    sub('A sua combinação: ' + res.titulo);
    para(res.combo.d);
    para('O seu segundo C é ' + art(res.segundo) + ' ' + S.nome + '. ' + (res.segundo === 'D' ? SEGUNDO.D.replace(/^Ela/, 'Ele') : SEGUNDO[res.segundo]));

    /* ---------- natural x trabalho ---------- */
    secao('Adaptação', 'Natural e no trabalho', 'Comparar os dois retratos mostra o quanto você tem se ajustado ao seu ambiente atual.');
    var nivel = res.esforco < 8 ? ['Baixo', 'Você age no trabalho de um jeito muito parecido com o seu jeito natural. Isso costuma significar menos desgaste e mais autenticidade.']
      : res.esforco < 16 ? ['Moderado', 'Você faz alguns ajustes para atender às exigências do trabalho. É um nível saudável de adaptação, desde que haja tempo para recarregar.']
      : ['Alto', 'Você está se adaptando bastante para atender ao seu ambiente. Esse esforço consome energia e, com o tempo, pode gerar cansaço. Vale olhar com atenção para os pontos abaixo.'];
    k.text('Nível de adaptação: ' + nivel[0], { size: 14, style: 'bold', after: 2 });
    para(nivel[1]);
    if (res.adapt.length) {
      res.adapt.forEach(function (f) { sub(E[f].nome + ': ' + (res.dif[f] > 0 ? 'mais' : 'menos') + ' no trabalho (' + (res.dif[f] > 0 ? '+' : '') + res.dif[f] + ')'); para(C4.ADAPTA[f][res.dif[f] > 0 ? 'sobe' : 'desce']); });
    } else {
      para('Nenhum C mudou mais de 15 pontos entre o natural e o trabalho. O seu ambiente atual parece combinar com o seu jeito de ser.');
    }
    sub('Perguntas para pensar');
    k.bullets(['Em quais momentos do dia eu sinto que estou fingindo ser outra pessoa?', 'O que eu poderia mudar na minha rotina para trabalhar mais perto do meu jeito natural?', 'Onde eu recarrego a energia que gasto me adaptando?']);

    /* ---------- forças ---------- */
    secao('Talentos', 'As suas forças', 'Estes são os talentos que o seu estilo traz naturalmente. Use-os de forma consciente.');
    k.bullets(T.forcas, { size: 10.8 });
    sub('Pontos de atenção');
    k.text('Toda força em excesso vira um ponto cego. Estes são os riscos mais comuns do seu estilo.', { size: 10.2, color: k.C.mute, after: 3 });
    k.bullets(T.atencao, { size: 10.8, dot: [150, 140, 125] });

    /* ---------- decisão e comunicação ---------- */
    secao('Decisão e comunicação', 'Como você decide e se comunica');
    sub('Como você toma decisões'); para(T.decisao);
    sub('Como você se comunica'); para(T.comunica);
    sub('Como as pessoas devem falar com você');
    k.bullets(T.falar);
    sub('O que deve ser evitado com você');
    k.bullets(T.evitar, { dot: [150, 140, 125] });

    /* ---------- pressão ---------- */
    secao('Sob pressão', 'Como você reage ao estresse');
    para(T.pressao);
    sub('Sinais de alerta'); k.bullets(T.sinais, { dot: [150, 140, 125] });
    sub('O que ajuda você a voltar ao eixo'); k.bullets(T.ajuda);

    /* ---------- motivação ---------- */
    secao('Motivação', 'O que move você');
    sub('O que motiva você'); k.bullets(T.motivadores);
    sub('O que desmotiva você'); k.bullets(T.desmotivadores, { dot: [150, 140, 125] });
    sub('O seu ambiente ideal'); para(T.ambiente);

    /* ---------- liderança ---------- */
    secao('Liderança', 'Como você lidera e gosta de ser liderado');
    sub('Como você lidera'); para(T.lidera);
    sub('Como você gosta de ser liderado'); para(T.liderado);
    sub('Em vendas e negociação'); para(T.vendas);

    /* ---------- relações ---------- */
    secao('Relações', 'Você e os outros estilos', 'Cada pessoa tem o próprio código. Saber reconhecer o estilo do outro muda a qualidade das suas conversas.');
    C4.ORDEM.filter(function (f) { return f !== res.principal; }).forEach(function (f) {
      sub('Com pessoas de ' + E[f].nome);
      para(T.equipe[f]);
    });
    sub('Como reconhecer cada estilo');
    C4.ORDEM.forEach(function (f) {
      k.need(16);
      k.text(E[f].nome, { size: 10.8, style: 'bold', after: 0.5 });
      k.text(RECONHECER[f] + ' Como lidar: ' + COMO_LIDAR[f], { size: 10, color: k.C.mute, after: 3 });
    });

    /* ---------- produtividade ---------- */
    secao('Produtividade', 'O seu estilo e a sua produtividade', 'Esta é a parte que mais conversa com o método da Produtivamente: como o seu código influencia o uso do seu tempo e da sua energia.');
    sub('A sua armadilha'); para(T.armadilha);
    sub('Como você procrastina'); para(T.procrastina);
    sub('Gestão do tempo para o seu estilo'); k.bullets(T.tempo);
    sub('A sua rotina ideal'); para(T.rotina);

    /* ---------- desenvolvimento ---------- */
    secao('Desenvolvimento', 'As 3 competências para desenvolver', 'Escolha uma para começar. Desenvolver um ponto de atenção não é mudar quem você é, e sim ampliar o seu repertório.');
    T.competencias.forEach(function (c, i) {
      k.need(30);
      k.text((i + 1) + '. ' + c[0], { size: 13, style: 'bold', after: 1.5 });
      para(c[1]);
      k.text('Prática: ' + c[2], { size: 10.6, style: 'bold', color: [150, 118, 30], after: 6 });
    });

    secao('Plano de ação', 'O seu plano de 21 dias', 'Três semanas, uma competência por semana. Marque cada ação quando fizer. Hábito se constrói com repetição, não com intensidade.');
    T.semanas.forEach(function (s) { sub(s[0]); caixas(s[1]); });

    secao('Acompanhamento', 'O seu diário dos 21 dias', 'Marque um X em cada dia em que você praticou a competência escolhida. Não quebre a corrente por dois dias seguidos.');
    k.text('Competência escolhida: ______________________________________________', { size: 11, after: 6 });
    (function () {
      var cw = (W - 2 * M) / 7, ch = 22, y0 = k.y;
      for (var d = 0; d < 21; d++) {
        var cx = M + (d % 7) * cw, cy = y0 + Math.floor(d / 7) * (ch + 4);
        doc.setDrawColor(200, 190, 170); doc.setLineWidth(0.3); doc.roundedRect(cx + 1, cy, cw - 2, ch, 1.5, 1.5);
        doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(150, 118, 30);
        doc.text('Dia ' + (d + 1), cx + 3, cy + 5);
      }
      k.y = y0 + 3 * (ch + 4) + 6;
    })();
    sub('O que eu aprendi nestes 21 dias');
    linhas(5);

    /* ---------- reflexão ---------- */
    secao('Reflexão', 'Perguntas para você responder', 'Escreva à mão, sem pressa. As respostas valem mais do que qualquer relatório.');
    T.reflexao.forEach(function (q) { k.need(36); k.text(q, { size: 11, style: 'bold', after: 1 }); linhas(3); });

    secao('Os 12 perfis', 'Os 12 perfis do Código 4C', 'A combinação dos seus dois Cs mais fortes forma o seu perfil. Conhecer os outros ajuda a entender as pessoas ao seu redor. O seu está destacado.');
    C4.ORDEM.forEach(function (p) {
      C4.ORDEM.forEach(function (q) {
        if (p === q) return;
        var c = C4.COMBOS[p + q], meu = (p === res.principal && q === res.segundo);
        k.need(20);
        k.text(c.n + ' · ' + E[p].nome + ' com ' + E[q].nome + (meu ? '  (o seu perfil)' : ''), { size: 10.8, style: 'bold', color: meu ? [150, 118, 30] : k.C.ink, after: 0.5 });
        k.text(c.d, { size: 9.6, color: k.C.mute, after: 3 });
      });
    });

    /* ---------- próximos passos ---------- */
    secao('Próximos passos', 'Do autoconhecimento à ação');
    para('Conhecer o seu código é o primeiro passo. O segundo é montar uma rotina que trabalhe a seu favor. Estes são os caminhos que a Produtivamente oferece para isso.');
    k.bullets([
      'Desafio 21 Dias: 21 dias guiados para criar foco, constância e novos hábitos.',
      'Livro Os Segredos da Produtividade: o método completo, com exemplos práticos.',
      'Diagnóstico de Produtividade gratuito: descubra onde a sua energia está vazando.',
      'Mentoria individual: um plano de produtividade feito sob medida para o seu código, a sua rotina e as suas metas.'
    ]);
    k.link('Desafio 21 Dias: eusouprodutivamente.com.br/#desafio', site + '/#desafio');
    k.link('Livro: eusouprodutivamente.com.br/#livro', site + '/#livro');
    k.link('Diagnóstico: eusouprodutivamente.com.br/diagnostico', site + '/diagnostico/?origem=relatorio-codigo4c');
    k.gap(4);
    k.cta('Quer usar o seu código a seu favor?', 'Na mentoria individual, eu analiso o seu Código 4C com você e monto um plano de produtividade sob medida. Me chame no WhatsApp e conte o seu resultado.', 'Falar com o Kleber no WhatsApp',
      I.waLink('Olá, Kleber! Fiz o Código 4C e o meu resultado foi ' + res.titulo + ' (' + res.subtitulo + '). Quero saber mais sobre a mentoria.'));

    sub('Sobre o Código 4C');
    k.text('O Código 4C é uma ferramenta de autoconhecimento criada pela Produtivamente, com questionário e textos próprios. Ela se inspira em estudos clássicos sobre o comportamento humano, como os de William Moulton Marston, publicados em 1928, que descrevem como as pessoas reagem a desafios, pessoas, ritmo e regras. O resultado reflete as suas respostas neste momento e pode mudar com o tempo. Não é teste psicológico nem substitui a avaliação de um profissional de saúde.', { size: 9, color: k.C.mute, lh: 1.5, after: 0 });

    k.footers(2);
    return doc;
  }
  root.C4.gerarPDF = gerarPDF;
})(typeof window !== 'undefined' ? window : globalThis);
