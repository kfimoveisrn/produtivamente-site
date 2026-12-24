/* Diagnóstico de Produtividade Produtivamente, baseado nas ferramentas da Masterclass
   (01 Mapa de Clareza Integral, 02 Mapa da Procrastinação, 03 Planejamento Semanal, 04 Plano de Virada). */
(function (root) {
  var AREAS = [
    { n: 'Vida profissional', d: 'Satisfação, organização e resultados no trabalho ou negócio.', a: 'Liste as 3 entregas que mais geram resultado no seu trabalho e reserve 2 blocos de foco para elas nesta semana.' },
    { n: 'Desenvolvimento intelectual', d: 'Leitura, aprendizado contínuo, cursos e crescimento mental.', a: 'Leia 10 páginas por dia durante 7 dias. Deixe o livro no lugar onde você pega o celular de manhã.' },
    { n: 'Espiritualidade', d: 'Conexão com algo maior: fé, meditação, oração ou silêncio.', a: 'Reserve 5 minutos por dia, sempre no mesmo horário, para oração, meditação ou silêncio.' },
    { n: 'Relacionamento amoroso', d: 'Qualidade, presença e cuidado com o relacionamento afetivo.', a: 'Marque um momento a dois nesta semana, sem celular na mesa.' },
    { n: 'Família', d: 'Presença, vínculos e qualidade das relações com pais, filhos e irmãos.', a: 'Escolha uma refeição por dia em família, sem telas, durante 7 dias.' },
    { n: 'Vida social', d: 'Amizades, círculo de convivência e conexões fora da família.', a: 'Mande mensagem hoje para dois amigos que você não vê há tempo e marque um encontro.' },
    { n: 'Hobbies e lazer', d: 'Tempo para atividades prazerosas, descanso ativo e diversão.', a: 'Coloque na agenda 1 hora de lazer nesta semana, com o mesmo peso de uma reunião.' },
    { n: 'Saúde mental', d: 'Equilíbrio emocional, controle do estresse e bem-estar.', a: 'Faça uma pausa de 3 minutos de respiração no meio do dia, todos os dias desta semana.' },
    { n: 'Saúde física', d: 'Estado geral de saúde: exames, vitalidade e disposição.', a: 'Marque hoje o check-up ou a consulta de rotina que você vem adiando.' },
    { n: 'Atividade física', d: 'Frequência de exercícios: academia, esporte, caminhada.', a: 'Caminhe 10 minutos por dia durante 7 dias. O mínimo conta.' },
    { n: 'Alimentação', d: 'Qualidade, consciência e regularidade dos hábitos alimentares.', a: 'Planeje as refeições da semana no domingo e deixe uma opção saudável pronta para os dias corridos.' },
    { n: 'Finanças', d: 'Controle de gastos, dívidas, poupança e clareza financeira.', a: 'Anote todos os gastos por 7 dias e separe R$ 100 por semana para a sua reserva.' },
    { n: 'Sono e descanso', d: 'Qualidade e regularidade do sono. Você acorda descansado?', a: 'Defina um horário fixo para dormir e desligue as telas 30 minutos antes.' },
    { n: 'Servir e contribuir', d: 'O quanto você impacta e contribui com outras pessoas.', a: 'Escolha uma pessoa para ajudar nesta semana, sem esperar nada em troca.' },
    { n: 'Propósito e sentido', d: 'Clareza sobre o motivo pelo qual você faz o que faz.', a: 'Escreva em uma frase por que você faz o que faz e deixe essa frase à vista na sua mesa.' }
  ];

  var PERFIS = {
    perf: { n: 'O Perfeccionista', d: 'Você só começa quando acredita que tudo está perfeito. O medo de falhar paralisa a ação, e o trabalho fica parado esperando as condições ideais.',
      t: 'Tarefa mínima viável: faça o mínimo necessário para dar o primeiro passo e melhore depois.', troca: 'No lugar de "ainda não está bom o bastante", diga "a primeira versão só precisa existir".',
      f: ['Tenho dificuldade de começar porque quero tudo perfeito.', 'Adio até ter as condições ideais.', 'Reviso demais antes de entregar.', 'Prefiro não fazer a fazer imperfeito.'] },
    ocup: { n: 'O Ocupado Crônico', d: 'Você faz muitas tarefas pequenas para fugir das importantes. Vive apagando incêndios e termina o dia cansado, sem avanço no que muda o jogo.',
      t: 'Eating the frog: identifique a tarefa mais importante e difícil do dia e faça ela primeiro.', troca: 'No lugar de "deixa eu só responder isso aqui", diga "primeiro o sapo, depois as mensagens".',
      f: ['Me mantenho ocupado, mas fujo do que realmente importa.', 'Termino o dia cansado e sem avanço.', 'Respondo mensagens antes do principal.', 'Digo sim para tudo que aparece.'] },
    sonh: { n: 'O Sonhador', d: 'Você tem muitas ideias, mas elas não saem do papel. Planeja mais do que faz e sempre parece faltar algo para começar.',
      t: 'Técnica dos 2 minutos e tarefa mínima viável: transforme cada ideia em um primeiro passo que caiba em poucos minutos.', troca: 'No lugar de "quando eu tiver tempo eu começo", diga "qual é o passo de 10 minutos que eu faço hoje?".',
      f: ['Tenho mil ideias, mas não executo.', 'Começo projetos e não termino.', 'Planejo mais do que faço.', 'Sempre falta um detalhe para começar.'] },
    rebe: { n: 'O Rebelde Interno', d: 'Você resiste a tarefas impostas, mesmo quando sabe que são boas para você. A cobrança, de fora ou de dentro, faz você travar.',
      t: 'Pomodoro: 25 minutos de foco e 5 de pausa. Um bloco curto não parece imposição e vence a resistência.', troca: 'No lugar de "eu tenho que fazer isso", diga "eu escolho fazer isso porque quero tal resultado".',
      f: ['A cobrança me faz travar.', 'Adio o que alguém me pediu.', 'Sei que é bom para mim e mesmo assim resisto.', 'Procrastino por raiva ou por resistência.'] },
    deso: { n: 'O Desorganizado', d: 'Você não sabe por onde começar. Sem clareza do que vem primeiro, se perde em distrações e deixa tudo para depois.',
      t: 'Time blocking: cada hora do dia tem dono. Nada entra na agenda sem um bloco reservado.', troca: 'No lugar de "tem coisa demais", diga "qual é a única coisa que, feita hoje, facilita todo o resto?".',
      f: ['Me perco entre tantas coisas e deixo tudo para depois.', 'Não sei qual tarefa vem primeiro.', 'Troco de tarefa o tempo todo.', 'Perco tempo procurando as coisas.'] }
  };
  var PORDEM = ['perf', 'ocup', 'sonh', 'rebe', 'deso'];

  var EXEC = [
    { q: 'Planejo a minha semana antes de ela começar.', a: 'Reserve 20 minutos no domingo à noite para planejar a semana.' },
    { q: 'Sei quais são as 3 prioridades da minha semana.', a: 'Escolha as 3 prioridades da semana e escreva onde você veja todos os dias.' },
    { q: 'Faço primeiro a tarefa mais importante do dia.', a: 'Defina o sapo do dia na noite anterior e faça antes de abrir as mensagens.' },
    { q: 'Reservo blocos de foco na agenda para o que importa.', a: 'Bloqueie 2 horas de foco por dia na agenda, com o celular longe.' },
    { q: 'Tenho metas escritas, com número e prazo.', a: 'Reescreva uma meta no formato verbo + número + prazo. Exemplo: ler 12 livros até dezembro.' },
    { q: 'Reviso as minhas metas pelo menos uma vez por mês.', a: 'Marque na agenda o último domingo do mês para uma revisão de 30 minutos.' },
    { q: 'Delego o que não precisa ser feito por mim.', a: 'Liste 3 tarefas que outra pessoa pode fazer e delegue uma ainda esta semana.' },
    { q: 'Começo o dia sem abrir as redes sociais.', a: 'Deixe o celular longe da cama e só abra as redes depois da primeira tarefa do dia.' },
    { q: 'Termino o dia sabendo o que avancei.', a: 'Antes de dormir, anote 1 vitória do dia e a primeira tarefa de amanhã.' },
    { q: 'Consigo dizer não para o que não é prioridade.', a: 'Antes de aceitar um pedido, responda "vou ver a minha agenda e te digo".' }
  ];
  var ESCALA = ['Nunca', 'Às vezes', 'Quase sempre'];

  var NIVEIS = [
    { min: 80, n: 'Alta performance', d: 'Você tem clareza e método. O próximo passo é sustentar o ritmo sem perder saúde e família pelo caminho.' },
    { min: 60, n: 'Em construção', d: 'Você já tem uma base boa. Os ajustes agora são de foco e de constância, para o resultado aparecer com menos desgaste.' },
    { min: 40, n: 'Esforço sem direção', d: 'Você trabalha muito, mas parte da sua energia vaza para o que não é prioridade. Falta método para transformar esforço em resultado.' },
    { min: 0, n: 'Modo sobrevivência', d: 'Hoje a rotina decide por você e o dia vira uma sequência de incêndios. A boa notícia: pequenas mudanças já trazem resultado rápido.' }
  ];

  /* r = { notas:[15 números 0-10], marcas:{perf:[bool x4],...}, exec:[10 números 0-2] } */
  function pontuar(r) {
    var soma = r.notas.reduce(function (a, b) { return a + b; }, 0);
    var clareza = Math.round(soma / 150 * 100);
    var cont = {}, total = 0;
    PORDEM.forEach(function (p) { cont[p] = (r.marcas[p] || []).filter(Boolean).length; total += cont[p]; });
    var perfil = PORDEM.slice().sort(function (a, b) { return cont[b] - cont[a] || PORDEM.indexOf(a) - PORDEM.indexOf(b); })[0];
    if (total === 0) perfil = null;
    var procr = Math.round(total / 20 * 100);
    var execSoma = r.exec.reduce(function (a, b) { return a + b; }, 0);
    var execucao = Math.round(execSoma / 20 * 100);
    var indice = Math.round(clareza * 0.4 + execucao * 0.4 + (100 - procr) * 0.2);
    var nivel = NIVEIS.filter(function (n) { return indice >= n.min; })[0];
    var idx = AREAS.map(function (a, i) { return i; });
    var fortes = idx.slice().sort(function (a, b) { return r.notas[b] - r.notas[a] || a - b; }).slice(0, 3);
    var fracas = idx.slice().sort(function (a, b) { return r.notas[a] - r.notas[b] || a - b; }).slice(0, 3);
    var lacunas = r.exec.map(function (v, i) { return { v: v, i: i }; }).filter(function (o) { return o.v < 2; })
      .sort(function (a, b) { return a.v - b.v || a.i - b.i; }).map(function (o) { return o.i; });
    var bons = r.exec.map(function (v, i) { return v === 2 ? i : -1; }).filter(function (i) { return i >= 0; });
    return { notas: r.notas, soma: soma, clareza: clareza, cont: cont, perfil: perfil, procr: procr, exec: r.exec, execucao: execucao,
      indice: indice, nivel: nivel, fortes: fortes, fracas: fracas, lacunas: lacunas, bons: bons };
  }

  function resumoTexto(res) {
    return 'Índice ' + res.indice + '/100 (' + res.nivel.n + ') · Clareza ' + res.soma + '/150 · Execução ' + res.execucao + '% · Procrastinação: ' + (res.perfil ? PERFIS[res.perfil].n : 'sem perfil dominante');
  }

  function plano(res) {
    var p = res.perfil ? PERFIS[res.perfil] : null;
    var lac = res.lacunas.length ? EXEC[res.lacunas[0]].a : 'Bloqueie na agenda os horários das 3 prioridades da semana.';
    return [
      'Dia 1: escolha as 3 prioridades da semana e coloque cada uma na agenda, com dia e horário.',
      'Dia 2: ' + AREAS[res.fracas[0]].n + '. ' + AREAS[res.fracas[0]].a,
      'Dia 3: teste a técnica do seu perfil. ' + (p ? p.t : 'Faça primeiro a tarefa mais importante do dia.'),
      'Dia 4: ' + AREAS[res.fracas[1]].n + '. ' + AREAS[res.fracas[1]].a,
      'Dia 5: ' + lac,
      'Dia 6: ' + AREAS[res.fracas[2]].n + '. ' + AREAS[res.fracas[2]].a,
      'Dia 7: revise a semana. O que funcionou, o que travou e qual ajuste você faz. Refaça este diagnóstico em 30 dias e compare.'
    ];
  }

  function radar(k, notas, cx, cy, R) {
    var doc = k.doc, n = notas.length, i, a, pts = [];
    doc.setLineWidth(0.2);
    [2, 4, 6, 8, 10].forEach(function (lv) {
      var ring = [];
      for (i = 0; i < n; i++) { a = -Math.PI / 2 + i * 2 * Math.PI / n; ring.push([cx + Math.cos(a) * R * lv / 10, cy + Math.sin(a) * R * lv / 10]); }
      doc.setDrawColor(222, 214, 196);
      for (i = 0; i < n; i++) { var p1 = ring[i], p2 = ring[(i + 1) % n]; doc.line(p1[0], p1[1], p2[0], p2[1]); }
    });
    for (i = 0; i < n; i++) {
      a = -Math.PI / 2 + i * 2 * Math.PI / n;
      doc.setDrawColor(230, 224, 210); doc.line(cx, cy, cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      pts.push([cx + Math.cos(a) * R * notas[i] / 10, cy + Math.sin(a) * R * notas[i] / 10]);
      var lx = cx + Math.cos(a) * (R + 5.5), ly = cy + Math.sin(a) * (R + 5.5);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(7.2); doc.setTextColor(90, 86, 78);
      var al = Math.abs(Math.cos(a)) < 0.2 ? 'center' : (Math.cos(a) > 0 ? 'left' : 'right');
      doc.text(String(i + 1).padStart(2, '0') + ' · ' + notas[i], lx, ly + 1.2, { align: al });
    }
    var d = []; for (i = 1; i < pts.length; i++) d.push([pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]]);
    if (doc.GState) { doc.saveGraphicsState(); doc.setGState(new doc.GState({ opacity: 0.35 })); }
    doc.setFillColor(201, 168, 76); doc.lines(d, pts[0][0], pts[0][1], [1, 1], 'F', true);
    if (doc.GState) doc.restoreGraphicsState();
    doc.setDrawColor(160, 125, 40); doc.setLineWidth(0.7); doc.lines(d, pts[0][0], pts[0][1], [1, 1], 'S', true);
    pts.forEach(function (p) { doc.setFillColor(160, 125, 40); doc.circle(p[0], p[1], 0.8, 'F'); });
  }

  function gerarPDF(lead, res, logo) {
    var I = root.RECURSOS, doc = I.newDoc(), k = I.Kit(doc, { logo: logo, title: 'Diagnóstico de Produtividade · ' + lead.nome }), site = I.CONFIG.SITE;
    var P = res.perfil ? PERFIS[res.perfil] : null;
    doc.setProperties({ title: 'Diagnóstico de Produtividade Produtivamente - ' + lead.nome, author: 'Kleber Fernandes | Produtivamente' });
    k.cover('Diagnóstico de Produtividade', lead.nome, 'Baseado nas ferramentas da Masterclass · ' + I.hoje());

    // placar
    var y0 = k.y;
    doc.setFillColor(10, 10, 10); doc.roundedRect(k.M, y0, 52, 40, 3, 3, 'F');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(34); doc.setTextColor(212, 175, 55);
    doc.text(String(res.indice), k.M + 26, y0 + 22, { align: 'center' });
    doc.setFontSize(7.5); doc.setTextColor(220, 214, 200); doc.text('ÍNDICE DE PRODUTIVIDADE', k.M + 26, y0 + 30, { align: 'center' });
    doc.text('DE 0 A 100', k.M + 26, y0 + 34, { align: 'center' });
    k.y = y0 + 1;
    k.text(res.nivel.n, { x: k.M + 60, size: 17, style: 'bold', after: 1.5 });
    k.text(res.nivel.d, { x: k.M + 60, size: 10.3, lh: 1.45, after: 0 });
    k.y = Math.max(k.y, y0 + 40) + 8;

    k.bar('Clareza de vida (Mapa de Clareza Integral)', res.clareza, { right: res.soma + ' de 150' });
    k.bar('Execução semanal (método e rotina)', res.execucao);
    k.bar('Controle da procrastinação', 100 - res.procr, { color: [178, 150, 80] });
    k.text('O índice combina os três pilares: clareza pesa 40%, execução 40% e controle da procrastinação 20%.', { size: 8.8, color: k.C.mute, after: 4 });

    k.h2('A sua roda da vida', 'Ferramenta 01 · Mapa de Clareza Integral');
    k.need(92);
    radar(k, res.notas, k.W / 2, k.y + 42, 34);
    k.y += 88;
    var leg = AREAS.map(function (a, i) { return String(i + 1).padStart(2, '0') + ' ' + a.n; });
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7.6); doc.setTextColor(105, 100, 92);
    for (var i = 0; i < 15; i++) { var c = i % 3, rr = Math.floor(i / 3); doc.text(leg[i], k.M + c * 60, k.y + rr * 4.2, { baseline: 'top' }); }
    k.y += 24;

    k.h2('Onde está a sua força');
    k.bullets(res.fortes.map(function (i) { return AREAS[i].n + ': nota ' + res.notas[i] + '. ' + AREAS[i].d; }));
    k.text('Use essas áreas como alavanca. Quem está bem em uma área tem energia para puxar as outras.', { size: 9.8, color: k.C.mute, after: 3 });
    k.h2('O que está pedindo atenção');
    res.fracas.forEach(function (i) {
      k.need(16);
      k.text(AREAS[i].n + ': nota ' + res.notas[i], { size: 10.6, style: 'bold', after: 0.5 });
      k.text('Primeiro passo: ' + AREAS[i].a.charAt(0).toLowerCase() + AREAS[i].a.slice(1), { size: 10.2, after: 2.5 });
    });

    k.h2('O seu perfil de procrastinação', 'Ferramenta 02 · Mapa da Procrastinação');
    if (P) {
      k.text(P.n, { size: 14, style: 'bold', after: 1.5 });
      k.text(P.d, { size: 10.5, lh: 1.5, after: 3 });
      k.kicker('Técnica para testar esta semana');
      k.text(P.t, { size: 10.5, after: 3 });
      k.panel(function () { k.text(P.troca, { size: 10.8, style: 'italic', x: k.M + 2, after: 0 }); });
      var outros = PORDEM.filter(function (p) { return p !== res.perfil && res.cont[p] >= 2; });
      if (outros.length) k.text('Também apareceu em você: ' + outros.map(function (p) { return PERFIS[p].n; }).join(', ') + '.', { size: 9.8, color: k.C.mute, after: 3 });
    } else {
      k.text('Você não se reconheceu em nenhuma das frases de procrastinação. Ótimo sinal. Fique de olho nos momentos de cansaço, que é quando o padrão costuma aparecer.', { size: 10.5, after: 3 });
    }

    k.h2('A sua execução semanal', 'Ferramenta 03 · Planejamento Semanal');
    if (res.bons.length) { k.kicker('O que você já faz bem'); k.bullets(res.bons.map(function (i) { return EXEC[i].q; })); }
    if (res.lacunas.length) {
      k.kicker('O que vai fazer diferença');
      res.lacunas.slice(0, 5).forEach(function (i) {
        k.need(14);
        k.text(EXEC[i].q.replace(/\.$/, '') + ' (hoje: ' + ESCALA[res.exec[i]].toLowerCase() + ')', { size: 10.3, style: 'bold', after: 0.5 });
        k.text(EXEC[i].a, { size: 10, after: 2.5 });
      });
    }

    k.h2('O seu plano de 7 dias', 'Comece amanhã');
    k.bullets(plano(res), { size: 10.2 });

    k.h2('Para ir além', 'Próximos passos');
    k.text('Este diagnóstico mostra onde você está. A Ferramenta da Virada, a mesma que eu uso na masterclass, ajuda você a decidir onde quer chegar em 2027. Ela pede a soma da sua roda e o seu perfil de procrastinação, que você acabou de descobrir.', { size: 10.5, lh: 1.5, after: 3 });
    k.link('Baixar a Ferramenta da Virada: eusouprodutivamente.com.br/ferramenta', site + '/ferramenta/?origem=relatorio-diagnostico');
    k.link('Desafio 21 Dias: eusouprodutivamente.com.br/#desafio', site + '/#desafio');
    k.link('Livro Os Segredos da Produtividade: eusouprodutivamente.com.br/#livro', site + '/#livro');
    k.gap(2);
    k.cta('Quer um plano sob medida?', 'Na mentoria individual, eu analiso o seu diagnóstico com você e monto um plano de produtividade para a sua rotina e as suas metas de 2027. Me chame no WhatsApp e conte o seu índice.', 'Falar com o Kleber no WhatsApp',
      I.waLink('Olá, Kleber! Fiz o Diagnóstico de Produtividade e meu índice deu ' + res.indice + ' (' + res.nivel.n + '). Quero saber mais sobre a mentoria.'));
    k.text('Diagnóstico de autoconhecimento baseado nas ferramentas da Masterclass Os Segredos da Produtividade. Não substitui avaliação de saúde ou psicológica.', { size: 8.3, color: k.C.mute, after: 0 });
    k.footers();
    return doc;
  }

  function exemplo() {
    return { notas: [7, 5, 6, 6, 8, 4, 3, 5, 6, 4, 5, 6, 4, 7, 8],
      marcas: { perf: [true, false, true, false], ocup: [true, true, true, false], sonh: [false, true, false, false], rebe: [false, false, false, false], deso: [false, true, false, false] },
      exec: [1, 2, 1, 0, 1, 0, 1, 0, 2, 1] };
  }

  root.DIAG = { AREAS: AREAS, PERFIS: PERFIS, PORDEM: PORDEM, EXEC: EXEC, ESCALA: ESCALA, pontuar: pontuar, resumoTexto: resumoTexto, gerarPDF: gerarPDF, exemplo: exemplo };
})(typeof window !== 'undefined' ? window : globalThis);
