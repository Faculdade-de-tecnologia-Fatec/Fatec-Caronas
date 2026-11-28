function listarSolicitacoes() {
  return dados.solicitacoes;
}

function buscarSolicitacao(id) {
  return dados.solicitacoes.find(
    solicitacao => String(solicitacao.id) === String(id)
  );
}

function adicionarSolicitacao(solicitacao) {
  if (!buscarAluno(solicitacao.raPassageiro)) {
    throw new Error('Somente alunos cadastrados podem solicitar caronas.');
  }

  const oferta = buscarOferta(solicitacao.idOferta);

  if (!oferta || oferta.status !== 'Ativa') {
    throw new Error('Oferta não encontrada ou indisponível.');
  }

  if (calcularVagasLivres(oferta.id) <= 0) {
    throw new Error('Não existem vagas disponíveis nesta oferta.');
  }

  if (solicitacao.tipo === 'Fixa' && oferta.sentido !== 'Ida e volta') {
    throw new Error('A solicitação fixa só existe em ofertas de ida e volta.');
  }

  const novaSolicitacao = {
    ...solicitacao,
    id: dados.solicitacoes.length
      ? Math.max(...dados.solicitacoes.map(solicitacao => Number(solicitacao.id))) + 1
      : 1,
    status: 'Pendente'
  };

  dados.solicitacoes.push(novaSolicitacao);

  salvar();

  return novaSolicitacao;
}

function removerSolicitacao(id) {
  dados.solicitacoes = dados.solicitacoes.filter(
    solicitacao => String(solicitacao.id) !== String(id)
  );

  salvar();
}

function atualizarStatusSolicitacao(id, novoStatus) {
  const solicitacao = buscarSolicitacao(id);

  if (!solicitacao) {
    throw new Error('Solicitação não encontrada.');
  }

  const statusPermitidos = [
    'Pendente',
    'Aceita',
    'Recusada',
    'Cancelada'
  ];

  if (!statusPermitidos.includes(novoStatus)) {
    throw new Error('Status inválido.');
  }

  if (novoStatus === 'Aceita') {
    const oferta = buscarOferta(solicitacao.idOferta);

    if (!oferta || calcularVagasLivres(oferta.id) <= 0) {
      throw new Error('Não existem vagas disponíveis.');
    }
  }

  solicitacao.status = novoStatus;

  salvar();
}
