// Parâmetros da URL
const params = new URLSearchParams(window.location.search);
const idOferta = params.get('id');

// Pagina
const tituloPagina = document.querySelector('.pagina-titulo');

// Informações da carona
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

// Informações do motorista
const tituloMotorista = document.getElementById('titulo-motorista');
const motoristaAvatar = document.getElementById('motorista-avatar');
const motoristaNome = document.getElementById('motorista-nome');
const motoristaCurso = document.getElementById('motorista-curso');

// Solicitação de vaga
const painelSolicitacao = document.getElementById('painel-solicitacao');
const tituloVagas = document.getElementById('titulo-vagas');
const descricaoVagas = document.getElementById('descricao-vagas');
const tipoSolicitacao = document.getElementById('tipo-solicitacao');
const tipoSelecionado = document.querySelector('input[name="tipo"]:checked');

// Botões
const botaoSolicitarVaga = document.getElementById('solicitar-vaga');
const botaoIndisponivel = document.getElementById('botao-indisponivel');
const botaoBuscarOutraCarona = document.getElementById('buscar-outra-carona');

// Avisos
const avisoLotada = document.getElementById('aviso-lotada');
const avisoCancelada = document.getElementById('aviso-cancelada');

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

  const [origem, destino] = oferta.sentido.split('→').map(local => local.trim());
  const motorista = buscarAluno(oferta.raMotorista);
  const vagasDisponiveis = calcularVagasLivres(oferta.id);
  const ofertaCancelada = oferta.status === 'Cancelada';
  const ofertaAtiva = oferta.status === 'Ativa';
  const semVagas = vagasDisponiveis === 0;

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

  const solicitacaoIndisponivel = !ofertaAtiva || semVagas;
  if (solicitacaoIndisponivel) {
    tituloVagas.textContent = ofertaCancelada
      ? 'Oferta cancelada'
      : semVagas
        ? 'Todas as vagas foram preenchidas'
        : 'Oferta indisponível';
    descricaoVagas.textContent = 'Não é possível solicitar vagas nesta oferta.';
  } else {
    const vagasOcupadas = Number(oferta.vagas) - vagasDisponiveis;
    tituloVagas.textContent = `${vagasDisponiveis} ${vagasDisponiveis === 1 ? 'vaga restante' : 'vagas restantes'}`;
    descricaoVagas.textContent = `${vagasOcupadas} ${vagasOcupadas === 1 ? 'vaga ocupada' : 'vagas ocupadas'} de ${oferta.vagas}.`;
  }

  avisoCancelada.hidden = !ofertaCancelada;
  avisoLotada.hidden = !ofertaAtiva || !semVagas;
  botaoSolicitarVaga.hidden = solicitacaoIndisponivel;
  botaoIndisponivel.hidden = !solicitacaoIndisponivel;
  botaoIndisponivel.textContent = ofertaCancelada
    ? 'Oferta cancelada'
    : semVagas
      ? 'Sem vagas'
      : 'Oferta indisponível';
  botaoBuscarOutraCarona.hidden = !solicitacaoIndisponivel;
}

carregarDetalhesOferta();

function obterSentido(oferta) {
  const [origem, destino] = oferta.sentido.split('→').map(local => local.trim().toLowerCase());

  if (destino === 'fatec') return '↗ Ida';
  if (origem === 'fatec') return '↙ Volta';

  return null;
}