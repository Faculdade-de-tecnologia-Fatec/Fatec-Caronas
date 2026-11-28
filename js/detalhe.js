const params = new URLSearchParams(window.location.search);
const idOferta = params.get('id');

const tituloPagina = document.querySelector('.pagina-titulo');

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

const motoristaAvatar = document.getElementById('motorista-avatar');
const motoristaNome = document.getElementById('motorista-nome');
const motoristaCurso = document.getElementById('motorista-curso');

const tituloVagas = document.getElementById('titulo-vagas');
const descricaoVagas = document.getElementById('descricao-vagas');
const tipoSolicitacao = document.getElementById('tipo-solicitacao');
const statusSolicitacao = document.getElementById('status-solicitacao');

const botaoSolicitarVaga = document.getElementById('solicitar-vaga');
const botaoIndisponivel = document.getElementById('botao-indisponivel');
const botaoBuscarOutraCarona = document.getElementById('buscar-outra-carona');

const avisoLotada = document.getElementById('aviso-lotada');
const avisoCancelada = document.getElementById('aviso-cancelada');

botaoSolicitarVaga.addEventListener('click', () => {
  try {
    criarSolicitacao();
    carregarDetalhesOferta();
  } catch (error) {
    statusSolicitacao.hidden = false;
    statusSolicitacao.textContent = `Erro: ${error.message}`;
  }
});

function carregarDetalhesOferta() {
  const oferta = buscarOferta(idOferta);

  if (!oferta) {
    conteudoDetalhes.hidden = true;
    ofertaNaoEncontrada.hidden = false;
    tituloPagina.innerHTML = '<h1>Oferta não encontrada</h1>';
    return;
  }

  conteudoDetalhes.hidden = false;
  ofertaNaoEncontrada.hidden = true;

  const { origem, destino } = obterTrajeto(oferta);
  const motorista = buscarAluno(oferta.raMotorista);

  const vagasDisponiveis = calcularVagasLivres(oferta.id);

  const ofertaCancelada = oferta.status === 'Cancelada';
  const ofertaAtiva = oferta.status === 'Ativa';
  const semVagas = vagasDisponiveis === 0;

  detalheSentido.textContent = obterSentido(oferta) || oferta.sentido;
  detalheData.textContent = oferta.status;
  detalheHorario.textContent = obterHorario(oferta);
  detalheOrigem.textContent = origem;
  detalheOrigemDescricao.textContent = origem === 'FATEC'
    ? 'Entrada principal do campus'
    : 'Encontro em local público';
  detalheDestino.textContent = destino;
  detalheDestinoDescricao.textContent = destino === 'FATEC'
    ? 'Entrada principal do campus'
    : 'Encontro em local público';
  detalhePontoEncontro.textContent = `${oferta.pontoEncontro} · região ${oferta.regiao}`;
  detalheDias.textContent = `${oferta.dias} · ${descreverHorarios(oferta)}`;
  detalhePrevisao.textContent = oferta.combustivel
    ? `Combustível · ${oferta.combustivel}`
    : '';

  if (motorista) {
    motoristaAvatar.textContent = motorista.nome
      .split(/\s+/)
      .slice(0, 2)
      .map(nome => nome.charAt(0).toUpperCase())
      .join('');
    motoristaNome.textContent = motorista.nome;
    motoristaCurso.textContent = `${nomeCursoDoAluno(motorista)} · ${motorista.semestre}`;
  } else {
    motoristaNome.closest('.detalhe-motorista').hidden = true;
  }

  const alunoAtual = obterAlunoAtual();
  const ofertaPropria = alunoAtual &&
    String(alunoAtual.ra) === String(oferta.raMotorista);

  const solicitacaoExistente = alunoAtual
    ? listarSolicitacoes().find(solicitacao =>
        String(solicitacao.idOferta) === String(oferta.id) &&
        String(solicitacao.raPassageiro) === String(alunoAtual.ra) &&
        ['Pendente', 'Aceita'].includes(solicitacao.status)
      )
    : null;

  const solicitacaoIndisponivel = !ofertaAtiva || semVagas;

  const solicitacaoBloqueada =
    !alunoAtual || ofertaPropria ||
    solicitacaoExistente || solicitacaoIndisponivel;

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
    const vagasOcupadas = Number(oferta.vagas) - vagasDisponiveis;
    tituloVagas.textContent =
      `${vagasDisponiveis} ${vagasDisponiveis === 1 ? 'vaga restante' : 'vagas restantes'}`;
    descricaoVagas.textContent =
      `${vagasOcupadas} ${vagasOcupadas === 1 ? 'vaga ocupada' : 'vagas ocupadas'} de ${oferta.vagas}.`;
  }

  tipoSolicitacao.hidden = solicitacaoBloqueada;

  const opcaoFixa = tipoSolicitacao.querySelector('input[value="Fixa"]');
  const permiteFixa = oferta.sentido === 'Ida e volta';

  opcaoFixa.closest('label').hidden = !permiteFixa;

  if (!permiteFixa && opcaoFixa.checked) {
    tipoSolicitacao.querySelector('input[value="Avulsa"]').checked = true;
  }

  statusSolicitacao.hidden = !solicitacaoExistente;

  if (solicitacaoExistente) {
    statusSolicitacao.textContent =
      `Solicitação ${solicitacaoExistente.status.toLowerCase()} · Tipo ${solicitacaoExistente.tipo}.`;
  }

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

function criarSolicitacao() {
  const oferta = buscarOferta(idOferta);
  const alunoAtual = obterAlunoAtual();
  const tipoSelecionado =
    document.querySelector('input[name="tipo"]:checked');

  if (!oferta || oferta.status !== 'Ativa') {
    throw new Error('Esta oferta não está disponível.');
  }

  if (!alunoAtual) {
    throw new Error('Selecione um aluno antes de solicitar uma vaga.');
  }

  if (String(alunoAtual.ra) === String(oferta.raMotorista)) {
    throw new Error('Você não pode solicitar sua própria carona.');
  }

  const solicitacaoExistente = listarSolicitacoes().some(solicitacao =>
    String(solicitacao.idOferta) === String(oferta.id) &&
    String(solicitacao.raPassageiro) === String(alunoAtual.ra) &&
    ['Pendente', 'Aceita'].includes(solicitacao.status)
  );

  if (solicitacaoExistente) {
    throw new Error('Você já possui uma solicitação ativa para esta carona.');
  }

  if (!tipoSelecionado) {
    throw new Error('Selecione o tipo de solicitação.');
  }

  const solicitacao = {
    data: new Date().toLocaleDateString('en-CA'),
    raPassageiro: alunoAtual.ra,
    idOferta: Number(idOferta),
    tipo: tipoSelecionado.value
  };

  adicionarSolicitacao(solicitacao);
}