/* Conteúdo fixo do app: nome, categorias, regras, missões e textos de ajuda.
   Para trocar o nome do app, mude só NOME abaixo (e o title/manifest). */
const NOME = {
  app: 'Monetariamente',
  curto: 'Monetariamente',
  jornada: 'Desafio 21 Dias Monetariamente',
  assinatura: 'by Produtivamente'
};

/* Endereço do serviço de licenças (Apps Script publicado como app da web).
   Fora do site oficial fica vazio = modo prévia: a ativação aceita qualquer CPF válido. */
const VERSAO = '30/12/2026 f';
const LICENCA = {url: /(^|\.)eusouprodutivamente\.com\.br$/.test(location.hostname) ? 'https://script.google.com/macros/s/AKfycbyozH87JQZfScchUktkWWgFQ04jR_sn5i_Ud--c56XhnWUwXDxJmMYOQ1osOWyW5at-/exec' : '', suporte: 'https://wa.me/5584994174808', aparelhos: 2};

const CATS = [
  {id:'receitas',     n:'Receitas',               c:'#1d7a4a'},
  {id:'moradia',      n:'Moradia e contas da casa',c:'#163a6e'},
  {id:'mercado',      n:'Mercado',                c:'#2f8f83'},
  {id:'alimentacao',  n:'Alimentação fora',       c:'#d97a2b'},
  {id:'transporte',   n:'Transporte',             c:'#5a6fd1'},
  {id:'assinaturas',  n:'Assinaturas',            c:'#a347b8'},
  {id:'saude',        n:'Saúde',                  c:'#2aa36b'},
  {id:'educacao',     n:'Educação',               c:'#3c8fd9'},
  {id:'lazer',        n:'Lazer e viagens',        c:'#e0a21b'},
  {id:'compras',      n:'Compras',                c:'#d4567a'},
  {id:'telefone',     n:'Celular e internet',     c:'#6b7f99'},
  {id:'tarifas',      n:'Tarifas e juros',        c:'#b3372b'},
  {id:'dividas',      n:'Dívidas e empréstimos',  c:'#7a2e4a'},
  {id:'aportes',      n:'Investimentos e aportes', c:'#d9a91a'},
  {id:'transferencias',n:'Transferências',        c:'#8a94a6'},
  {id:'outros',       n:'Outros',                 c:'#9aa5b5'}
];

/* Palavras que o app procura na descrição do movimento (sem acento, em maiúsculas). */
const REGRAS_PADRAO = [
  ['aportes', ['APLICACAO','APLIC ','RESGATE','CDB','RDB','LCI','LCA','TESOURO','CONSORCIO','CAPITALIZACAO','PREVIDENCIA','CORRETORA','DTVM','INVESTIMENTO','CONSTRUTORA','POUPANCA']],
  ['dividas', ['EMPRESTIMO','FINANCIAMENTO','CONSIGNADO','CREDITO PESSOAL','PARCELA EMPREST']],
  ['tarifas', ['TARIFA','JUROS','IOF','ANUIDADE','MULTA','ENCARGO','MORA','CESTA DE SERVICOS','PACOTE SERVICOS']],
  ['assinaturas', ['NETFLIX','SPOTIFY','AMAZON PRIME','PRIME VIDEO','DISNEY','HBO','MAX.COM','YOUTUBE','APPLE.COM','ICLOUD','GOOGLE ONE','GOOGLE STORAGE','DEEZER','GLOBOPLAY','PARAMOUNT','CRUNCHYROLL','CHATGPT','OPENAI','CANVA','DROPBOX','MICROSOFT','ADOBE','TELECINE','STAR+','KINDLE UNLIMITED','AUDIBLE']],
  ['telefone', ['VIVO','CLARO','TIM ','OI FIBRA','OI MOVEL','INTERNET','FIBRA','BRISANET']],
  ['moradia', ['ALUGUEL','CONDOMIN','NEOENERGIA','COSERN','ENERGIA','CAERN','SANEAMENTO','AGUA','GAS ','IPTU','LUZ']],
  ['mercado', ['SUPERMERC','MERCADINHO','ATACAD','ASSAI','CARREFOUR','NORDESTAO','PAO DE ACUCAR','EXTRA ','HORTIFRUTI','FEIRA','MERCADO ']],
  ['alimentacao', ['IFOOD','IFD*','RAPPI','RESTAUR','LANCHONETE','PADARIA','PIZZA','BURGER','MCDONALDS','BK ','CAFE','SORVET','AÇAI','ACAI','CHURRASC','BAR ']],
  ['transporte', ['UBER','99APP','99 POP','99*','POSTO','SHELL','IPIRANGA','PETROBRAS','BR MANIA','COMBUSTIV','ESTACIONAMENTO','ESTAPAR','PEDAGIO','SEM PARAR','VELOE','DETRAN','IPVA']],
  ['saude', ['FARMACIA','DROGA','PAGUE MENOS','DROGASIL','RAIA','UNIMED','HAPVIDA','AMIL','BRADESCO SAUDE','CLINICA','LABORAT','HOSPITAL','ODONTO','DENTIST','ACADEMIA','SMART FIT','BODY']],
  ['educacao', ['ESCOLA','COLEGIO','CURSO','FACULDADE','UNIVERSIDADE','LIVRARIA','UDEMY','HOTMART','ALURA','MENSALIDADE']],
  ['lazer', ['CINEMA','CINEPOLIS','INGRESSO','SYMPLA','SHOW','VIAGEM','HOTEL','POUSADA','AIRBNB','BOOKING','LATAM','GOL LINHAS','AZUL LINHAS','DECOLAR','PARQUE']],
  ['compras', ['SHOPEE','MERCADOLIVRE','MERCADO LIVRE','MAGALU','MAGAZINE','AMAZON','SHEIN','RENNER','RIACHUELO','C&A','ALIEXPRESS','AMERICANAS','CASAS BAHIA','ZARA','CENTAURO','NETSHOES','LOJA']],
  ['receitas', ['SALARIO','PROVENTOS','PIX RECEBIDO','TRANSFERENCIA RECEBIDA','TED RECEBIDA','DOC RECEBIDO','RENDIMENTO','DEPOSITO','DEP DINHEIRO','DEP ']],
  ['transferencias', ['TRANSFERENCIA ENTRE CONTAS','MESMA TITULARIDADE','TRANSFERENCIA PROGRAMADA','PAGAMENTO DE FATURA','PAGTO FATURA','PAG FATURA','PAGAMENTO CARTAO']]
];

/* As 21 missões da jornada. acao = tela que o botão abre. */
const MISSOES = [
  // Semana 1: Enxergar
  {t:'Seu ponto de partida', a:'contasbanco', b:'Cadastrar contas',
   x:'Todo controle começa por saber onde o dinheiro mora. Cadastre sua conta principal e cada cartão de crédito que você usa. Leva dois minutos e é a base de tudo o que vem depois.'},
  {t:'Deixe o app a um toque', a:'instalar', b:'Ver como instalar',
   x:'Quem precisa procurar o app, esquece de usar. Salve o ícone na tela inicial do celular, ao lado dos apps que você abre todo dia.'},
  {t:'Importe o extrato do mês', a:'importar', b:'Importar extrato',
   x:'No app do seu banco, baixe o extrato do mês em arquivo (OFX, CSV ou PDF) e importe aqui. Você vai ver, talvez pela primeira vez, o mês inteiro numa tela só.'},
  {t:'Importe a fatura do cartão', a:'importar', b:'Importar fatura',
   x:'O cartão é onde o dinheiro some sem barulho. Baixe a fatura em arquivo no app do cartão e importe. Marque que é fatura de cartão para os valores entrarem como saída.'},
  {t:'Ensine o app', a:'movimentos', b:'Revisar movimentos',
   x:'Abra 10 movimentos e corrija a categoria dos que estiverem errados. Marque a opção de aplicar a todos: na próxima importação, o app já acerta sozinho.'},
  {t:'Os gastos invisíveis', a:'novo', b:'Lançar um gasto',
   x:'Dinheiro vivo, o cafezinho, o Pix pequeno que você nem lembra. Lance à mão pelo menos três gastos que não aparecem no extrato. São eles que fecham a conta.'},
  {t:'Leia o seu mês', a:'painel', b:'Abrir o painel', nota:'Qual categoria mais pesou no seu mês? Escreva aqui.',
   x:'Abra o painel e olhe com calma. Qual categoria pesou mais do que você imaginava? Escreva a resposta. Fechar a primeira semana enxergando já coloca você à frente da maioria.'},
  // Semana 2: Cortar
  {t:'Raio-X das assinaturas', a:'raiox', b:'Abrir o Raio-X',
   x:'Veja tudo o que se repete todo mês na sua conta e no seu cartão. Para cada item, marque se você mantém ou se vai cancelar. Olhe o custo no ano: é ali que a ficha cai.'},
  {t:'Cancele uma', a:'raiox', b:'Ver assinaturas',
   x:'Escolha pelo menos uma assinatura que você não usa de verdade e cancele hoje, no próprio serviço. Dinheiro que você recupera sem ganhar um real a mais.'},
  {t:'Caça às cobranças em dobro', a:'raiox', b:'Ver cobranças repetidas',
   x:'O app aponta cobranças iguais, no mesmo lugar, em poucos dias. Confira cada uma. Algumas são normais, outras são erro de quem cobrou.'},
  {t:'Tarifas e juros', a:'raiox', b:'Ver tarifas e juros',
   x:'Some quanto você pagou de tarifa, juros, IOF e anuidade. Muitas dessas cobranças podem ser reduzidas com um pedido ao banco ou com a troca de pacote.'},
  {t:'Conteste o que estiver errado', a:'guia', b:'Abrir o guia',
   x:'Leia o guia de cobrança indevida. Se achou uma cobrança errada, comece hoje a contestação, com protocolo anotado. Quem não pede, não recebe de volta.'},
  {t:'Os pequenos gastos', a:'metas', b:'Definir um limite',
   x:'Veja quanto foi em alimentação fora e delivery no mês. Defina um limite para essa categoria. O painel vai avisar quando você chegar perto.'},
  {t:'Investimentos e dívidas', a:'investimentos', b:'Abrir investimentos',
   x:'Cadastre seus investimentos, consórcios, títulos e bens que está pagando, e depois cada dívida com saldo, parcela e juros, em Mais, Dívidas e empréstimos. O app mostra o seu patrimônio líquido, quando cada dívida acaba e qual quitar primeiro.'},
  // Semana 3: Planejar
  {t:'Receitas e despesas fixas', a:'fixos', b:'Cadastrar fixos',
   x:'Cadastre o que entra e o que sai todo mês, com o dia: salário, aluguel, energia, internet, escola, plano de saúde. O app avisa os vencimentos e mostra o previsto do mês.'},
  {t:'Seu primeiro sonho', a:'sonhos', b:'Criar um sonho',
   x:'Dinheiro organizado precisa de um destino. Crie um sonho com valor e prazo: uma viagem, um curso, a troca do carro. O app mostra quanto guardar por mês.'},
  {t:'Reserva de emergência', a:'sonhos', b:'Criar a reserva',
   x:'Crie a meta da sua reserva de emergência, entre 3 e 6 meses do seu custo de vida. É ela que separa um imprevisto de uma dívida.'},
  {t:'Metas e limites', a:'metas', b:'Definir metas',
   x:'Defina a meta do mês para os cartões e limites para pelo menos três categorias. Limite não é castigo, é decisão tomada antes da vontade aparecer.'},
  {t:'Pague-se primeiro', a:'sonhos', b:'Guardar um valor',
   x:'Guarde hoje um valor em um dos seus sonhos, mesmo que pequeno. A partir de agora, o primeiro pagamento do mês é para você.'},
  {t:'Cópia de segurança', a:'backup', b:'Fazer a cópia',
   x:'Seus dados ficam só no seu aparelho. Faça a cópia de segurança e guarde o arquivo num lugar seu, como o seu e-mail ou a sua nuvem.'},
  {t:'Seu novo mês', a:'acoes', b:'Abrir plano de ação', nota:'Meu compromisso para o próximo mês é...',
   x:'Revise o seu plano de ação e escreva o seu compromisso para o próximo mês, em uma frase. Depois, conclua a missão e receba o seu selo do desafio.'}
];

const CONQUISTAS = [
  {id:'passo',   n:'Primeiro passo'},
  {id:'import',  n:'Primeira importação'},
  {id:'semana1', n:'Semana 1'},
  {id:'cacador', n:'Caçador de assinaturas'},
  {id:'olho',    n:'Olho vivo'},
  {id:'semana2', n:'Semana 2'},
  {id:'sonho',   n:'Sonhador'},
  {id:'seq7',    n:'7 dias seguidos'},
  {id:'total',   n:'Jornada completa'}
];

const MANUAL = [
  ['Ative o app', 'Abra o link que chegou depois da compra e digite o seu código de ativação.'],
  ['Salve o ícone na tela inicial', 'No iPhone, abra no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início. No Android, abra no Chrome, toque nos três pontos e em Instalar app.'],
  ['Cadastre contas e cartões', 'Em Mais, Contas e cartões, inclua sua conta principal e cada cartão.'],
  ['Importe o extrato e a fatura', 'No app do seu banco, procure por exportar extrato. OFX ou CSV são os mais precisos, e PDF também funciona. Depois, na tela Início, toque em Importar extrato ou fatura e escolha o arquivo.'],
  ['Leia o painel e o Raio-X', 'O Início mostra renda, despesas, sobra, cartões contra a meta, patrimônio e para onde o dinheiro foi. O Raio-X aponta assinaturas que se repetem e cobranças em dobro.'],
  ['Cadastre fixos, dívidas, patrimônio e sonhos', 'Em Mais: Receitas e despesas fixas, Investimentos, Dívidas e empréstimos, Patrimônio, Score de crédito, Milhas e pontos, Metas, Plano de ação e Sonhos. O app avisa vencimentos e mostra a evolução mês a mês.'],
  ['Faça a cópia de segurança', 'Em Mais, Cópia de segurança. Guarde o arquivo e use-o para levar seus dados para outro aparelho.']
];

const FAQ = [
  ['Meus dados vão para algum lugar?', 'Não. Ficam só no seu aparelho. Nem a Produtivamente consegue ver os seus números.'],
  ['Preciso dar a senha do banco?', 'Nunca. Você baixa o arquivo do extrato no app do seu banco e importa aqui.'],
  ['Funciona no iPhone e no Android?', 'Sim, e também no computador, pelo navegador.'],
  ['Posso usar no celular e no computador ao mesmo tempo?', 'Nesta versão, escolha um aparelho principal. Para levar os dados ao outro, use a cópia de segurança.'],
  ['E se eu trocar de celular ou apagar o navegador?', 'Faça a cópia de segurança antes. Sem ela, os dados se perdem.'],
  ['Meu banco só me dá o extrato em PDF. Funciona?', 'Funciona. O app lê o PDF no seu aparelho e mostra a lista para você conferir: desmarque o que não for movimento e toque no valor para trocar entrada por saída. Se o PDF tiver senha, o app pede, e muitos bancos usam os números do CPF. PDF que é só uma imagem, como foto ou digitalização, não dá para ler.'],
  ['É assinatura?', 'Não. Você paga uma vez e o app é seu.'],
  ['Dá para atualizar os investimentos pelo extrato?', 'Sim. Em Investimentos, toque em Importar posição e escolha o Excel da Área do Investidor da B3 ou da sua corretora. O app mostra cada saldo para você conferir antes de salvar. O PDF também é aceito, mas pode sair com erros. Consórcio, capitalização, previdência e imóvel na planta são atualizados à mão.'],
  ['O app indica investimentos?', 'Não. Ele organiza o que você já tem, como aplicações, previdência, consórcios e bens em pagamento, e mostra a evolução. Não recomenda onde investir.'],
  ['Posso pedir o dinheiro de volta?', 'Sim, em até 7 dias da compra.'],
  ['O app mostra meu score do Serasa?', 'O Serasa não libera o score para outros apps. Você confere no app ou no site do Serasa, anota aqui uma vez por mês e o app guarda o histórico.'],
  ['Achei uma cobrança indevida. O que faço?', 'Abra o Guia de cobrança indevida, em Mais.']
];

const GUIA = [
  ['Junte as provas', 'Salve a fatura ou o extrato com a cobrança, prints do pedido e qualquer conversa com a empresa.'],
  ['Fale com a empresa que cobrou', 'Use o SAC ou o app da empresa, explique o erro e peça o estorno. Anote o número do protocolo, a data e o nome de quem atendeu.'],
  ['Se foi no cartão, conteste com o banco', 'No app do cartão, procure por contestar compra. O banco abre uma análise com a loja e pode devolver o valor na fatura.'],
  ['Registre no consumidor.gov.br', 'Se não resolver, registre a reclamação na plataforma pública consumidor.gov.br, onde a empresa tem prazo para responder.'],
  ['Procure os órgãos de defesa do consumidor', 'Sem solução, leve o caso ao órgão de defesa do consumidor da sua cidade ou ao Juizado Especial Cível, que atende causas menores sem custo inicial.']
];
