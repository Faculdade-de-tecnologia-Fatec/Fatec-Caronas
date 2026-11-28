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

function listarSolicitacoesDaOferta(idOferta) {
  return dados.solicitacoes.filter(
    solicitacao => String(solicitacao.idOferta) === String(idOferta)
  );
}

function buscarSolicitacaoParaResponder(id, raMotorista) {
  const solicitacao = buscarSolicitacao(id);

  if (!solicitacao) {
    throw new Error('Solicitação não encontrada.');
  }

  const oferta = buscarOferta(solicitacao.idOferta);

  if (!oferta || String(oferta.raMotorista) !== String(raMotorista)) {
    throw new Error('Só o motorista da carona pode responder esta solicitação.');
  }

  if (oferta.status !== 'Ativa') {
    throw new Error('Esta carona não está mais ativa.');
  }

  if (solicitacao.status !== 'Pendente') {
    throw new Error('Esta solicitação já foi respondida.');
  }

  return { solicitacao, oferta };
}

function aceitarSolicitacao(id, raMotorista) {
  const { solicitacao, oferta } = buscarSolicitacaoParaResponder(id, raMotorista);

  if (calcularVagasLivres(oferta.id) <= 0) {
    throw new Error('Não há vagas restantes para aceitar esta solicitação.');
  }

  solicitacao.status = 'Aceita';
  salvar();

  return solicitacao;
}

function recusarSolicitacao(id, raMotorista) {
  const { solicitacao } = buscarSolicitacaoParaResponder(id, raMotorista);

  solicitacao.status = 'Recusada';
  salvar();

  return solicitacao;
}

function listarSolicitacoesDoPassageiro(raPassageiro) {
  return dados.solicitacoes.filter(
    solicitacao => String(solicitacao.raPassageiro) === String(raPassageiro)
  );
}

function buscarSolicitacaoParaCancelar(id, raPassageiro) {
  const solicitacao = buscarSolicitacao(id);

  if (!solicitacao || String(solicitacao.raPassageiro) !== String(raPassageiro)) {
    throw new Error('Solicitação não encontrada.');
  }

  if (!['Pendente', 'Aceita'].includes(solicitacao.status)) {
    throw new Error('Só é possível cancelar uma solicitação pendente ou aceita.');
  }

  return solicitacao;
}

function cancelarSolicitacao(id, raPassageiro) {
  const solicitacao = buscarSolicitacaoParaCancelar(id, raPassageiro);

  solicitacao.status = 'Cancelada';
  salvar();

  return solicitacao;
}

function cancelarDataDaSolicitacao(id, raPassageiro, data) {
  const solicitacao = buscarSolicitacaoParaCancelar(id, raPassageiro);
  const oferta = buscarOferta(solicitacao.idOferta);

  if (solicitacao.tipo !== 'Fixa') {
    throw new Error('Só a solicitação fixa permite cancelar uma data.');
  }

  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(data || '')) || !oferta || !ofertaNoDia(oferta, nomeDoDiaDaSemana(data))) {
    throw new Error('Escolha uma data em que a carona acontece.');
  }

  const datasCanceladas = Array.isArray(solicitacao.datasCanceladas) ? solicitacao.datasCanceladas : [];

  if (!datasCanceladas.includes(data)) {
    solicitacao.datasCanceladas = [...datasCanceladas, data].sort();
    salvar();
  }

  return solicitacao;
}
