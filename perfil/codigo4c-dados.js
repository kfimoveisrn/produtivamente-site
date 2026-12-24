/* Código 4C · Produtivamente
   Ferramenta própria de perfil comportamental: Conquista, Conexão, Constância e Critério.
   Questionário e textos originais da Produtivamente. Ferramenta de autoconhecimento, não é teste psicológico.
   Chaves internas: A = Conquista, B = Conexão, C = Constância, D = Critério. */
(function (root) {
  var ORDEM = ['A', 'B', 'C', 'D'];

  var ESTILOS = {
    A: { nome: 'Conquista', adj: 'conquistador', cor: [201, 120, 40], eixo: 'Como você encara desafios, metas e decisões', mede: 'Mede a sua vontade de vencer obstáculos, assumir o comando e fazer as coisas acontecerem rápido.' },
    B: { nome: 'Conexão', adj: 'conector', cor: [201, 168, 76], eixo: 'Como você se relaciona, influencia e se expressa', mede: 'Mede a sua facilidade de criar laços, comunicar ideias, animar pessoas e influenciar.' },
    C: { nome: 'Constância', adj: 'constante', cor: [96, 140, 110], eixo: 'Como você lida com ritmo, rotina e mudanças', mede: 'Mede a sua preferência por estabilidade, cooperação, lealdade e um ritmo firme e previsível.' },
    D: { nome: 'Critério', adj: 'criterioso', cor: [70, 100, 140], eixo: 'Como você lida com regras, qualidade e detalhes', mede: 'Mede o seu cuidado com precisão, método, padrões de qualidade e decisões baseadas em fatos.' }
  };

  /* Parte 1 · Quem você é no geral (estilo natural): concordância de 1 a 5 */
  var NATURAL = [
    ['A', 'Gosto de estar no comando.'],
    ['B', 'Faço amizade com facilidade.'],
    ['C', 'Sou uma pessoa calma e paciente.'],
    ['D', 'Gosto das coisas organizadas e no lugar.'],
    ['A', 'Decido as coisas rápido.'],
    ['B', 'Adoro conversar e contar histórias.'],
    ['C', 'Gosto de rotina e de saber o que vem pela frente.'],
    ['D', 'Presto atenção aos detalhes.'],
    ['A', 'Adoro um desafio difícil.'],
    ['B', 'Me sinto bem quando as pessoas me notam.'],
    ['C', 'Prefiro ajudar a mandar.'],
    ['D', 'Penso bastante antes de decidir.'],
    ['A', 'Falo o que penso, de forma direta.'],
    ['B', 'Vejo o lado bom das coisas, sou otimista.'],
    ['C', 'Evito brigas e discussões.'],
    ['D', 'Gosto de fazer tudo do jeito certo.'],
    ['A', 'Fico impaciente quando as coisas demoram.'],
    ['B', 'Gosto de novidades e de conhecer gente nova.'],
    ['C', 'Sou fiel às pessoas e aos meus compromissos.'],
    ['D', 'Fico incomodado com erros.']
  ];

  /* Parte 2 · Como você age no trabalho: concordância de 1 a 5 */
  var AFIRMACOES = [
    ['A', 'Assumo a frente quando algo precisa ser decidido.'],
    ['B', 'Faço contatos novos com facilidade.'],
    ['C', 'Prefiro uma rotina previsível.'],
    ['D', 'Confiro os detalhes antes de entregar.'],
    ['A', 'Gosto de metas ousadas e de bater recordes.'],
    ['B', 'Gosto de apresentar ideias em público.'],
    ['C', 'Termino o que começo antes de pegar outra coisa.'],
    ['D', 'Sigo regras e procedimentos.'],
    ['A', 'Cobro resultado das pessoas de forma direta.'],
    ['B', 'Consigo animar a equipe quando o clima cai.'],
    ['C', 'Escuto antes de dar a minha opinião.'],
    ['D', 'Gosto de ter dados antes de decidir.'],
    ['A', 'Arrisco quando vejo uma boa oportunidade.'],
    ['B', 'Sei convencer as pessoas do meu ponto de vista.'],
    ['C', 'Mantenho a calma quando todos estão agitados.'],
    ['D', 'Planejo antes de começar.'],
    ['A', 'Tomo decisões difíceis sem adiar.'],
    ['B', 'Trabalho melhor em grupo do que sozinho.'],
    ['C', 'Sou procurado quando alguém precisa de ajuda.'],
    ['D', 'Prefiro fazer bem feito a fazer rápido.']
  ];
  var ESCALA = ['Discordo totalmente', 'Discordo', 'Neutro', 'Concordo', 'Concordo totalmente'];

  /* nomes das combinações: estilo principal + segundo estilo */
  var COMBOS = {
    AB: { n: 'O Mobilizador', d: 'Você une a força de quem faz acontecer com a facilidade de levar pessoas junto. Decide rápido, vende bem a ideia e contagia o time. O seu desafio é não atropelar quem precisa de mais tempo nem deixar os detalhes para depois.' },
    AC: { n: 'O Construtor', d: 'Você tem a firmeza de quem busca resultado e a persistência de quem não larga no meio. Constrói com método e assume responsabilidades até o fim. O seu desafio é aceitar mudanças de rota sem sentir que perdeu o controle.' },
    AD: { n: 'O Estrategista', d: 'Você combina ambição com análise. Enxerga onde quer chegar e calcula o caminho. É exigente consigo e com os outros. O seu desafio é cuidar das relações, porque nem todo mundo acompanha o seu padrão e a sua velocidade.' },
    BA: { n: 'O Inspirador', d: 'Você é a energia que puxa o grupo e a coragem que dá o primeiro passo. Tem carisma, iniciativa e muita capacidade de influenciar. O seu desafio é transformar entusiasmo em constância e terminar o que começa.' },
    BC: { n: 'O Agregador', d: 'Você junta pessoas e mantém o grupo unido. É caloroso, acessível e tem um jeito leve de lidar com todo mundo. O seu desafio é dizer não, enfrentar conversas difíceis e proteger o seu tempo.' },
    BD: { n: 'O Articulador', d: 'Você comunica com clareza e entusiasmo, e sustenta o que diz com conteúdo. Ensina, explica e convence com argumento. O seu desafio é equilibrar o desejo de agradar com o seu senso crítico, sem se cobrar demais.' },
    CA: { n: 'O Pilar', d: 'Você é a base firme da equipe: confiável, persistente e com foco em entregar. Não precisa de holofote para fazer acontecer. O seu desafio é se posicionar mais cedo e não esperar a situação ficar insustentável para agir.' },
    CB: { n: 'O Conselheiro', d: 'Você escuta como poucos e cria um ambiente de confiança ao seu redor. As pessoas procuram você para desabafar e pedir opinião. O seu desafio é cuidar das suas próprias prioridades com o mesmo carinho que cuida das dos outros.' },
    CD: { n: 'O Guardião', d: 'Você preserva a qualidade, a ordem e a consistência. Segue o processo, entrega com cuidado e não deixa nada se perder. O seu desafio é aceitar o novo com mais abertura e decidir sem esperar a certeza total.' },
    DA: { n: 'O Arquiteto', d: 'Você planeja com precisão e executa com determinação. Gosta de sistemas que funcionam e de resultados que podem ser medidos. O seu desafio é tolerar o imperfeito e delegar sem refazer tudo do seu jeito.' },
    DB: { n: 'O Consultor', d: 'Você une conhecimento técnico com boa comunicação. Explica o complexo de um jeito simples e conquista confiança pela competência. O seu desafio é não se perder no excesso de análise antes de agir.' },
    DC: { n: 'O Especialista', d: 'Você é profundo, cuidadoso e confiável. Domina o que faz e entrega com padrão alto e regularidade. O seu desafio é sair da zona de conforto, se expor mais e aceitar riscos calculados.' }
  };

  /* como cada fator aparece conforme a intensidade */
  var FAIXAS = {
    A: { alta: 'Você gosta de comandar, decide rápido e se move por desafios. Quando algo trava, você empurra.', media: 'Você assume a frente quando precisa, mas não faz questão de controlar tudo. Sabe a hora de puxar e a hora de seguir.', baixa: 'Você prefere colaborar a disputar. Decide com calma e se sente melhor quando o ambiente não é de competição.' },
    B: { alta: 'Você se energiza com pessoas, fala com facilidade e influencia pelo entusiasmo.', media: 'Você se relaciona bem e sabe se expressar, mas também gosta de momentos mais reservados.', baixa: 'Você é mais reservado e prefere poucas e boas conexões. Fala quando tem algo importante a dizer.' },
    C: { alta: 'Você valoriza rotina, estabilidade e lealdade. É paciente e constante, e não gosta de mudanças bruscas.', media: 'Você aprecia alguma rotina, mas se adapta às mudanças sem grande desgaste.', baixa: 'Você gosta de variedade e de movimento. A rotina repetitiva cansa você, e a mudança anima.' },
    D: { alta: 'Você é detalhista, organizado e exigente com qualidade. Precisa de dados para decidir.', media: 'Você cuida da qualidade nas coisas importantes, sem se prender a cada detalhe.', baixa: 'Você prefere a visão geral aos detalhes e lida bem com improviso. Regras demais incomodam você.' }
  };

  /* diferença entre o natural e o trabalho */
  var ADAPTA = {
    A: { sobe: 'No trabalho você aumenta a sua Conquista: assume mais o comando e decide mais rápido do que faria por natureza. Isso costuma ser exigência do cargo e consome energia ao longo do tempo.', desce: 'No trabalho você reduz a sua Conquista: segura a vontade de comandar e de acelerar. Vale perguntar se o ambiente está pedindo menos iniciativa do que você tem para dar.' },
    B: { sobe: 'No trabalho você aumenta a sua Conexão: fala, negocia e se expõe mais do que gostaria. Reserve momentos de silêncio para recarregar.', desce: 'No trabalho você reduz a sua Conexão: fica mais contido do que é. Ambientes muito formais ou isolados podem estar apagando parte do seu brilho.' },
    C: { sobe: 'No trabalho você aumenta a sua Constância: segue mais rotina e paciência do que é natural para você. Procure espaços de variedade para não se sentir preso.', desce: 'No trabalho você reduz a sua Constância: vive mais correria e mudança do que gostaria. Isso desgasta. Crie pequenos rituais fixos no seu dia.' },
    D: { sobe: 'No trabalho você aumenta o seu Critério: se cobra mais detalhe e controle do que é natural. Cuidado com o cansaço de manter um padrão que não é seu.', desce: 'No trabalho você reduz o seu Critério: entrega mais rápido e com menos conferência do que gostaria. Isso pode gerar a sensação de trabalho mal acabado.' }
  };

  /* respostas: {natural:[0..4 x20], trabalho:[0..4 x20]}
     Cada C é comparado com a média da própria pessoa, para tirar o efeito de quem concorda com tudo. */
  function escala(itens, resp) {
    var soma = { A: 0, B: 0, C: 0, D: 0 }, cont = { A: 0, B: 0, C: 0, D: 0 }, tot = 0, n = 0, out = {};
    itens.forEach(function (it, i) { var v = resp[i]; if (v != null) { soma[it[0]] += v; cont[it[0]]++; tot += v; n++; } });
    var media = n ? tot / n : 2;
    ORDEM.forEach(function (f) {
      var m = cont[f] ? soma[f] / cont[f] : media;
      out[f] = Math.max(3, Math.min(97, Math.round(50 + (m - media) * 28)));
    });
    return out;
  }
  function pontuar(r) {
    var natural = escala(NATURAL, r.natural), trab = escala(AFIRMACOES, r.trabalho);
    function rank(o) { return ORDEM.slice().sort(function (a, b) { return o[b] - o[a] || ORDEM.indexOf(a) - ORDEM.indexOf(b); }); }
    var rn = rank(natural), rt = rank(trab), p = rn[0], s = rn[1];
    var faixa = {}; ORDEM.forEach(function (f) { faixa[f] = natural[f] >= 60 ? 'alta' : (natural[f] >= 40 ? 'media' : 'baixa'); });
    var dif = {}; ORDEM.forEach(function (f) { dif[f] = trab[f] - natural[f]; });
    var adapt = ORDEM.filter(function (f) { return Math.abs(dif[f]) >= 15; });
    var esforco = Math.round(ORDEM.reduce(function (t, f) { return t + Math.abs(dif[f]); }, 0) / 4);
    var combo = COMBOS[p + s];
    return { natural: natural, trabalho: trab, rank: rn, rankTrab: rt, principal: p, segundo: s, combo: combo,
      titulo: combo.n, subtitulo: ESTILOS[p].nome + ' com ' + ESTILOS[s].nome, faixa: faixa, dif: dif, adapt: adapt, esforco: esforco,
      equilibrado: (natural[p] - natural[s]) < 6 };
  }
  function resumoTexto(res) {
    return res.titulo + ' · ' + res.subtitulo + ' · natural ' + ORDEM.map(function (f) { return ESTILOS[f].nome + ' ' + res.natural[f]; }).join(', ') +
      ' · trabalho ' + ORDEM.map(function (f) { return ESTILOS[f].nome + ' ' + res.trabalho[f]; }).join(', ');
  }

  root.C4 = { ORDEM: ORDEM, ESTILOS: ESTILOS, NATURAL: NATURAL, AFIRMACOES: AFIRMACOES, ESCALA: ESCALA, COMBOS: COMBOS, FAIXAS: FAIXAS, ADAPTA: ADAPTA, pontuar: pontuar, resumoTexto: resumoTexto };
})(typeof window !== 'undefined' ? window : globalThis);
