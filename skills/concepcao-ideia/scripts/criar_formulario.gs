/**
 * Cria o formulário "Conte sua ideia" e a planilha de respostas ligada a ele.
 *
 * Rode UMA vez, em https://script.google.com, logado na conta dona da pasta
 * "Projetos" (Drive pessoal). Passos:
 *   1. Novo projeto > apague o conteúdo > cole este arquivo inteiro.
 *   2. Preencha RESPONSAVEL e CONTATO logo abaixo. Ajuste PRAZO_GUARDA se quiser.
 *   3. Escolha a função criarFormulario e clique em Executar. Autorize o acesso.
 *
 * O script:
 *   - cria o formulário e a planilha "Respostas do formulário de ideias";
 *   - move os dois para a pasta "Projetos";
 *   - grava os links e o modelo de link com o ID do projeto na aba "Formulário"
 *     da planilha "Parâmetros do processo", que a skill concepcao-ideia lê.
 *
 * Se algo já existir ou estiver faltando, ele para com uma mensagem clara antes de
 * criar qualquer coisa. Se falhar no meio, manda para a lixeira o que ele próprio
 * criou nesta execução, para não deixar nada pela metade. Versão 1.0.0.
 */

// ---- Preencha antes de rodar -------------------------------------------------
const RESPONSAVEL = '';            // quem trata os dados: nome ou empresa
const CONTATO = '';                // e-mail para o titular pedir acesso, correção ou exclusão
const PRAZO_GUARDA = '12 meses';   // por quanto tempo as respostas ficam guardadas sem contratação
// ------------------------------------------------------------------------------

const PASTA_RAIZ = 'Projetos';
const PLANILHA_PARAMETROS = 'Parâmetros do processo';
const ABA_CONFIG = 'Formulário';
const NOME_FORMULARIO = 'Conte sua ideia';
const NOME_RESPOSTAS = 'Respostas do formulário de ideias';
const ABA_RESPOSTAS = 'Respostas';
const MARCADOR_ID = 'ID_DO_PROJETO';
const VERSAO = '1.0.0';

function criarFormulario() {
  // 1. Conferências antes de criar qualquer coisa
  if (!RESPONSAVEL.trim() || !CONTATO.trim()) {
    throw new Error('Preencha RESPONSAVEL e CONTATO no início do script antes de rodar.');
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(CONTATO.trim())) {
    throw new Error('CONTATO precisa ser um e-mail válido.');
  }
  const pasta = unico_(DriveApp.getRootFolder().getFoldersByName(PASTA_RAIZ),
                       'a pasta "' + PASTA_RAIZ + '" na raiz do Drive');
  const params = SpreadsheetApp.open(unico_(pasta.getFilesByName(PLANILHA_PARAMETROS),
                                            'a planilha "' + PLANILHA_PARAMETROS + '" dentro de ' + PASTA_RAIZ));
  const config = params.getSheetByName(ABA_CONFIG);
  if (!config) {
    throw new Error('A aba "' + ABA_CONFIG + '" não existe em "' + PLANILHA_PARAMETROS + '".');
  }
  if (String(config.getRange('B2').getValue()).trim()) {
    throw new Error('O formulário já foi criado (há um link em "' + ABA_CONFIG + '"!B2). ' +
                    'Para recriar, apague os valores de B2:B6 antes de rodar de novo.');
  }
  if (pasta.getFilesByName(NOME_FORMULARIO).hasNext() || pasta.getFilesByName(NOME_RESPOSTAS).hasNext()) {
    throw new Error('Já existe "' + NOME_FORMULARIO + '" ou "' + NOME_RESPOSTAS + '" em ' + PASTA_RAIZ +
                    '. Remova ou renomeie antes de rodar.');
  }

  // 2. Criação, com desfazer em caso de falha
  const criados = [];
  try {
    montar_(pasta, config, criados);
  } catch (erro) {
    criados.forEach(function (id) {
      try { DriveApp.getFileById(id).setTrashed(true); } catch (e) { /* já removido */ }
    });
    throw new Error('A criação falhou e o que foi criado nesta execução foi para a lixeira. Motivo: ' + erro.message);
  }
}

function montar_(pasta, config, criados) {
  const form = FormApp.create(NOME_FORMULARIO);
  criados.push(form.getId());
  form.setDescription(
    'Este formulário ajuda a entender o problema que você quer resolver antes de falarmos em solução. ' +
    'Leva de 10 a 15 minutos. Responda com as suas palavras: exemplos reais ajudam mais do que descrições gerais. ' +
    'Nenhuma pergunta tem resposta certa, e você pode deixar em branco as que não forem obrigatórias.');
  form.setProgressBar(true);
  form.setAllowResponseEdits(false);
  form.setShowLinkToRespondAgain(false);
  form.setConfirmationMessage(
    'Obrigado. Recebemos as suas respostas e vamos entrar em contato pelo e-mail informado.');

  form.addSectionHeaderItem()
    .setTitle('Privacidade')
    .setHelpText(
      'Os dados informados aqui são tratados por ' + RESPONSAVEL.trim() + ' apenas para avaliar a sua ideia e responder a você. ' +
      'Base legal: procedimentos preliminares a um possível contrato, a seu pedido (LGPD, art. 7º, V). ' +
      'As respostas ficam guardadas no Google e podem ser analisadas com apoio de ferramentas de inteligência artificial, ' +
      'sempre sob responsabilidade de ' + RESPONSAVEL.trim() + '. Elas não são vendidas nem cedidas a terceiros e ficam guardadas por ' +
      PRAZO_GUARDA.trim() + ' se não houver contratação. ' +
      'Para acessar, corrigir ou pedir a exclusão dos seus dados, escreva para ' + CONTATO.trim() + '. ' +
      'Não inclua aqui senhas, documentos pessoais nem dados de outras pessoas.');
  form.addCheckboxItem()
    .setTitle('Aviso de privacidade')
    .setChoiceValues(['Li o aviso de privacidade acima'])
    .setRequired(true);

  // Identificação
  const itemId = form.addTextItem()
    .setTitle('Código do projeto')
    .setHelpText('Já vem preenchido no link que você recebeu. Não altere.')
    .setRequired(true);
  form.addTextItem().setTitle('Seu nome').setRequired(true);
  form.addTextItem()
    .setTitle('E-mail para contato')
    .setRequired(true)
    .setValidation(FormApp.createTextValidation().requireTextIsEmail()
      .setHelpText('Informe um e-mail válido.').build());
  form.addTextItem().setTitle('Empresa ou organização');
  form.addTextItem().setTitle('Telefone ou WhatsApp');

  // O problema
  form.addPageBreakItem().setTitle('O problema');
  paragrafo_(form, '1. Qual problema você quer resolver? Descreva sem falar ainda da solução.', true);
  paragrafo_(form, '2. Conte a última vez em que esse problema aconteceu. O que foi feito na ocasião?', true);
  paragrafo_(form, '3. Quem sofre com esse problema no dia a dia? E quem decide sobre ele?', true);
  form.addCheckboxItem()
    .setTitle('4. Como esse problema é resolvido hoje?')
    .setChoiceValues(['Planilha', 'WhatsApp ou e-mail', 'Papel', 'Outro sistema', 'Ainda não é resolvido'])
    .showOtherOption(true)
    .setRequired(true);
  paragrafo_(form, '5. Conte como funciona hoje, em poucas linhas.', false);
  paragrafo_(form, '6. Quanto esse problema custa hoje? Pode ser em horas por semana, dinheiro perdido, clientes perdidos ou risco.', false);

  // O resultado
  form.addPageBreakItem().setTitle('O resultado esperado');
  paragrafo_(form, '7. Como vamos saber, em 90 dias, que deu certo? Se puder, dê um número.', true);
  paragrafo_(form, '8. O que acontece se nada for feito?', false);
  paragrafo_(form, '9. Qual seria a menor versão que já resolveria parte do problema?', false);

  // Restrições
  form.addPageBreakItem().setTitle('Restrições');
  paragrafo_(form, '10. Existe uma data que não pode passar? Qual, e por quê?', false);
  paragrafo_(form, '11. Já existe uma faixa de investimento prevista, para construir e para manter por mês? Se ainda não houver, deixe em branco.', false);
  form.addCheckboxItem()
    .setTitle('12. Que tipo de informação o sistema vai tratar?')
    .setChoiceValues([
      'Dados pessoais de clientes, funcionários ou parceiros',
      'Dados financeiros ou pagamentos',
      'Senhas ou acesso a outros sistemas',
      'Documentos de terceiros',
      'Dados de saúde ou outros dados sensíveis',
      'Nenhum desses',
      'Não sei'])
    .setRequired(true);
  paragrafo_(form, '13. Existe alguma regra legal, contratual ou de órgão regulador envolvida?', false);

  // Contexto
  form.addPageBreakItem().setTitle('Contexto');
  paragrafo_(form, '14. Quem vai usar o sistema, e quantas pessoas, aproximadamente, no primeiro ano?', true);
  paragrafo_(form, '15. O que já foi tentado antes, e por que não deu certo?', false);
  paragrafo_(form, '16. Há mais alguma coisa que devemos saber? Se tiver materiais, cole aqui os links.', false);

  // 3. Planilha de respostas
  const criada = SpreadsheetApp.create(NOME_RESPOSTAS);
  criados.push(criada.getId());
  form.setDestination(FormApp.DestinationType.SPREADSHEET, criada.getId());
  SpreadsheetApp.flush();
  Utilities.sleep(2000);
  const ss = SpreadsheetApp.openById(criada.getId());
  const abas = ss.getSheets();
  const ligada = abas.filter(function (a) { return a.getFormUrl(); });
  if (ligada.length !== 1) {
    throw new Error('não encontrei a aba de respostas ligada ao formulário.');
  }
  ligada[0].setName(ABA_RESPOSTAS);
  abas.forEach(function (a) { if (!a.getFormUrl()) { ss.deleteSheet(a); } });

  // 4. Mover para a pasta Projetos
  DriveApp.getFileById(form.getId()).moveTo(pasta);
  DriveApp.getFileById(ss.getId()).moveTo(pasta);

  // 5. Link com o ID do projeto e gravação da configuração
  const modelo = form.createResponse()
    .withItemResponse(itemId.createResponse(MARCADOR_ID))
    .toPrefilledUrl();
  if (modelo.indexOf(MARCADOR_ID) < 0) {
    throw new Error('o modelo de link não contém o marcador ' + MARCADOR_ID + '.');
  }
  config.getRange('B2:B6').setValues([
    [form.getPublishedUrl()],
    [form.getEditUrl()],
    [modelo],
    [ss.getId()],
    [Utilities.formatDate(new Date(), 'America/Bahia', 'yyyy-MM-dd HH:mm') + ' · script ' + VERSAO]
  ]);

  Logger.log('Formulário: ' + form.getPublishedUrl());
  Logger.log('Respostas: ' + ss.getUrl());
  Logger.log('Configuração gravada em "' + PLANILHA_PARAMETROS + '" > ' + ABA_CONFIG + '.');
  Logger.log('Último passo manual: no formulário, aba Respostas > menu de três pontos > ' +
             'ative "Receber notificações por e-mail para novas respostas".');
}

function paragrafo_(form, titulo, obrigatorio) {
  return form.addParagraphTextItem().setTitle(titulo).setRequired(obrigatorio);
}

function unico_(iterador, descricao) {
  if (!iterador.hasNext()) {
    throw new Error('Não encontrei ' + descricao + '.');
  }
  const item = iterador.next();
  if (iterador.hasNext()) {
    throw new Error('Há mais de um item com esse nome: ' + descricao + '. Deixe só um e rode de novo.');
  }
  return item;
}
