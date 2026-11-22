const params = new URLSearchParams(window.location.search);
const idOferta = params.get('id');

// Elementos da página
const tituloPagina = document.querySelector('.pagina-titulo');

// RF13: Elementos responsáveis por apresentar os dados da carona.
const conteudoDetalhes = document.querySelector('.detalhe-layout');
const detalheSentido = document.getElementById('detalhe-sentido');
const detalheData = document.getElementById('detalhe-data');
const detalheHorario = document.getElementById('detalhe-horario');
const detalheOrigem = document.getElementById('detalhe-origem');
const detalheOrigemDescricao = document.getElementById('detalhe-origem-descricao');
const detalheDestino = document.getElementById('detalhe-destino');
const detalheDestinoDescricao = document.getElementById('detalhe-destino-descricao');
const detalhePontoEncontro = document.getElementById('detalhe-ponto-encontro');
const detalheDias = document.getElementById('detalhe-dias');
const detalhePrevisao = document.getElementById('detalhe-previsao');
const ofertaNaoEncontrada = document.getElementById('oferta-nao-encontrada');

// RF13: Informações do motorista responsável pela oferta.
const tituloMotorista = document.getElementById('titulo-motorista');
const motoristaAvatar = document.getElementById('motorista-avatar');
const motoristaNome = document.getElementById('motorista-nome');
const motoristaCurso = document.getElementById('motorista-curso');

// RF14: Elementos para solicitar uma vaga na carona.
const painelSolicitacao = document.getElementById('painel-solicitacao');
const tituloVagas = document.getElementById('titulo-vagas');
const descricaoVagas = document.getElementById('descricao-vagas');
const tipoSolicitacao = document.getElementById('tipo-solicitacao');
const tipoSelecionado = document.querySelector('input[name="tipo"]:checked');
const statusSolicitacao = document.getElementById('status-solicitacao');

// Botões de solicitação e navegação.
const botaoSolicitarVaga = document.getElementById('solicitar-vaga');
const botaoIndisponivel = document.getElementById('botao-indisponivel');
const botaoBuscarOutraCarona = document.getElementById('buscar-outra-carona');

// RN08 e RN09: Avisos de indisponibilidade da oferta.
const avisoLotada = document.getElementById('aviso-lotada');
const avisoCancelada = document.getElementById('aviso-cancelada');

// RF14: Processa a solicitação e atualiza os detalhes da oferta.
botaoSolicitarVaga.addEventListener('click', () => {
  try {
    criarSolicitacao();
    carregarDetalhesOferta();
  } catch (error) {
    statusSolicitacao.hidden = false;
    statusSolicitacao.textContent = `Erro: ${error.message}`;
  }
});

// RF13: Carrega os detalhes da oferta selecionada.
// RN06, RN07, RN08 e RN09: Controla a disponibilidade da solicitação.
function carregarDetalhesOferta() {
  const oferta = buscarOferta(idOferta);

  // Exibe um estado vazio caso a oferta não exista.
  if (!oferta) {
    conteudoDetalhes.hidden = true;
    ofertaNaoEncontrada.hidden = false;
    tituloPagina.innerHTML = '<h1>Oferta não encontrada</h1>';
    return;
  }

  conteudoDetalhes.hidden = false;
  ofertaNaoEncontrada.hidden = true;

  // RF13: Recupera o trajeto, o motorista e as vagas disponíveis.
  const [origem, destino] = oferta.sentido.split('→').map(local => local.trim());
  const motorista = buscarAluno(oferta.raMotorista);

  // RN14: O cálculo das vagas disponiveis.
  const vagasDisponiveis = calcularVagasLivres(oferta.id);

  const ofertaCancelada = oferta.status === 'Cancelada';
  const ofertaAtiva = oferta.status === 'Ativa';
  const semVagas = vagasDisponiveis === 0;

  // RF13: Preenche as informações da carona.
  detalheSentido.textContent = obterSentido(oferta) || oferta.sentido;
  detalheData.textContent = oferta.status;
  detalheHorario.textContent = oferta.horarios;
  detalheOrigem.textContent = origem;
  detalheOrigemDescricao.textContent = `Região ${oferta.regiao}`;
  detalheDestino.textContent = destino;
  detalheDestinoDescricao.textContent = destino.toLowerCase() === 'fatec'
    ? 'Entrada principal do campus'
    : 'Destino da carona';
  detalhePontoEncontro.textContent = `${oferta.pontoEncontro} · região ${oferta.regiao}`;
  detalheDias.textContent = oferta.dias;
  detalhePrevisao.textContent = oferta.combustivel
    ? `Combustível · ${oferta.combustivel}`
    : '';

  // RF13: Apresenta as informações do motorista.
  if (motorista) {
    motoristaAvatar.textContent = motorista.nome
      .split(/\s+/)
      .slice(0, 2)
      .map(nome => nome.charAt(0).toUpperCase())
      .join('');
    motoristaNome.textContent = motorista.nome;
    motoristaCurso.textContent = `${motorista.curso} · ${motorista.semestre}`;
  } else {
    motoristaNome.closest('.detalhe-motorista').hidden = true;
  }

  // RN07: Identifica se o aluno é o motorista da própria oferta.
  const alunoAtual = obterAlunoAtual();
  const ofertaPropria = alunoAtual &&
    String(alunoAtual.ra) === String(oferta.raMotorista);

  // RN06: Verifica solicitações pendentes ou aceitas para a mesma oferta.
  const solicitacaoExistente = alunoAtual
    ? listarSolicitacoes().find(solicitacao =>
        String(solicitacao.idOferta) === String(oferta.id) &&
        String(solicitacao.raPassageiro) === String(alunoAtual.ra) &&
        ['Pendente', 'Aceita'].includes(solicitacao.status)
      )
    : null;

  // RN08 e RN09: Impede solicitações em ofertas sem vagas ou inativas.
  const solicitacaoIndisponivel = !ofertaAtiva || semVagas;

  // RN06 e RN07: Bloqueia solicitações duplicadas e do próprio motorista.
  const solicitacaoBloqueada =
    !alunoAtual || ofertaPropria ||
    solicitacaoExistente || solicitacaoIndisponivel;

  // RF14: Apresenta o motivo pelo qual a solicitação está indisponível.
  if (solicitacaoIndisponivel) {
    tituloVagas.textContent = ofertaCancelada
      ? 'Oferta cancelada'
      : semVagas
        ? 'Todas as vagas foram preenchidas'
        : 'Oferta indisponível';
    descricaoVagas.textContent = 'Não é possível solicitar vagas nesta oferta.';
  } else if (ofertaPropria) {
    tituloVagas.textContent = 'Esta carona é sua';
    descricaoVagas.textContent =
      'Você não pode solicitar uma vaga na própria carona.';
  } else if (!alunoAtual) {
    tituloVagas.textContent = 'Aluno não selecionado';
    descricaoVagas.textContent =
      'Selecione um aluno na sua conta antes de solicitar esta vaga.';
  } else if (solicitacaoExistente) {
    tituloVagas.textContent = 'Solicitação já enviada';
    descricaoVagas.textContent =
      'Você já possui uma solicitação ativa para esta carona.';
  } else {
    // RN14: Mostra a quantidade de vagas ocupadas e disponíveis.
    const vagasOcupadas = Number(oferta.vagas) - vagasDisponiveis;
    tituloVagas.textContent =
      `${vagasDisponiveis} ${vagasDisponiveis === 1 ? 'vaga restante' : 'vagas restantes'}`;
    descricaoVagas.textContent =
      `${vagasOcupadas} ${vagasOcupadas === 1 ? 'vaga ocupada' : 'vagas ocupadas'} de ${oferta.vagas}.`;
  }

  // RF14: Exibe os controles de solicitação somente quando permitido.
  tipoSolicitacao.hidden = solicitacaoBloqueada;
  statusSolicitacao.hidden = !solicitacaoExistente;

  if (solicitacaoExistente) {
    statusSolicitacao.textContent =
      `Solicitação ${solicitacaoExistente.status.toLowerCase()} · Tipo ${solicitacaoExistente.tipo}.`;
  }

  // RN08 e RN09: Atualiza os avisos e botões conforme o status da oferta.
  avisoCancelada.hidden = !ofertaCancelada;
  avisoLotada.hidden = !ofertaAtiva || !semVagas;
  botaoSolicitarVaga.hidden = solicitacaoBloqueada;
  botaoIndisponivel.hidden = !solicitacaoBloqueada;

  if (!alunoAtual) {
    botaoIndisponivel.textContent = 'Aluno não selecionado';
  } else if (solicitacaoExistente) {
    botaoIndisponivel.textContent = 'Solicitação já enviada';
  } else if (ofertaCancelada) {
    botaoIndisponivel.textContent = 'Oferta cancelada';
  } else if (semVagas) {
    botaoIndisponivel.textContent = 'Sem vagas';
  } else {
    botaoIndisponivel.textContent = 'Oferta indisponível';
  }

  botaoBuscarOutraCarona.hidden = !solicitacaoIndisponivel;
}

carregarDetalhesOferta();

// RF14: Cria uma solicitação para a oferta selecionada.
function criarSolicitacao() {
  const oferta = buscarOferta(idOferta);
  const alunoAtual = obterAlunoAtual();
  const tipoSelecionado =
    document.querySelector('input[name="tipo"]:checked');

  // RN09: Impede solicitações em ofertas canceladas ou inativas.
  if (!oferta || oferta.status !== 'Ativa') {
    throw new Error('Esta oferta não está disponível.');
  }

  // RN11: Exige a identificação de um aluno.
  if (!alunoAtual) {
    throw new Error('Selecione um aluno antes de solicitar uma vaga.');
  }

  // RN07: O motorista não pode solicitar uma vaga na própria oferta.
  if (String(alunoAtual.ra) === String(oferta.raMotorista)) {
    throw new Error('Você não pode solicitar sua própria carona.');
  }

  // RN06: Impede outra solicitação pendente ou aceita na mesma oferta.
  const solicitacaoExistente = listarSolicitacoes().some(solicitacao =>
    String(solicitacao.idOferta) === String(oferta.id) &&
    String(solicitacao.raPassageiro) === String(alunoAtual.ra) &&
    ['Pendente', 'Aceita'].includes(solicitacao.status)
  );

  if (solicitacaoExistente) {
    throw new Error('Você já possui uma solicitação ativa para esta carona.');
  }

  // RF14: Exige a seleção do tipo de solicitação.
  if (!tipoSelecionado) {
    throw new Error('Selecione o tipo de solicitação.');
  }

  const solicitacao = {
    raPassageiro: alunoAtual.ra,
    idOferta: Number(idOferta),
    tipo: tipoSelecionado.value
  };

  // A persistência e as validações compartilhadas pertencem a dados.js.
  adicionarSolicitacao(solicitacao);
}

// RF13: Identifica ida ou volta a partir da origem e do destino.
function obterSentido(oferta) {
  const [origem, destino] = oferta.sentido
    .split('→')
    .map(local => local.trim().toLowerCase());

  if (destino === 'fatec') return '↗ Ida';
  if (origem === 'fatec') return '↙ Volta';

  return null;
}