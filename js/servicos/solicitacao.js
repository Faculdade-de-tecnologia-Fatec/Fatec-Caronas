function listarSolicitacoes() {
  return dados.solicitacoes;
}

function buscarSolicitacao(id) {
  return dados.solicitacoes.find(
    solicitacao => String(solicitacao.id) === String(id)
  );
}

function dataDeHoje() {
  const hoje = new Date();

  return [hoje.getFullYear(), String(hoje.getMonth() + 1).padStart(2, '0'), String(hoje.getDate()).padStart(2, '0')].join('-');
}

function solicitacoesAtivasDoPassageiro(idOferta, raPassageiro) {
  return dados.solicitacoes.filter(
    solicitacao =>
      String(solicitacao.idOferta) === String(idOferta) &&
      String(solicitacao.raPassageiro) === String(raPassageiro) &&
      ['Pendente', 'Aceita'].includes(solicitacao.status)
  );
}

function temVagaPara(oferta, solicitacao) {
  return solicitacao.tipo === 'Fixa'
    ? calcularVagasLivres(oferta.id) > 0
    : calcularVagasLivres(oferta.id, solicitacao.data) > 0;
}

function adicionarSolicitacao(solicitacao) {
  if (!buscarAluno(solicitacao.raPassageiro)) {
    throw new Error('Somente alunos cadastrados podem solicitar caronas.');
  }

  const oferta = buscarOferta(solicitacao.idOferta);

  if (!oferta || oferta.status !== 'Ativa') {
    throw new Error('Oferta não encontrada ou indisponível.');
  }

  if (String(oferta.raMotorista) === String(solicitacao.raPassageiro)) {
    throw new Error('Você não pode solicitar uma vaga na sua própria carona.');
  }

  if (!['Avulsa', 'Fixa'].includes(solicitacao.tipo)) {
    throw new Error('Escolha se a solicitação é avulsa ou fixa.');
  }

  if (solicitacao.tipo === 'Fixa' && oferta.sentido !== 'Ida e volta') {
    throw new Error('A solicitação fixa só existe em ofertas de ida e volta.');
  }

  if (solicitacao.tipo === 'Avulsa') {
    const dataValida = /^\d{4}-\d{2}-\d{2}$/.test(String(solicitacao.data || ''));

    if (!dataValida || solicitacao.data < dataDeHoje() || !ofertaNoDia(oferta, nomeDoDiaDaSemana(solicitacao.data))) {
      throw new Error('Escolha uma data futura em que a carona acontece.');
    }
  }

  const ativas = solicitacoesAtivasDoPassageiro(oferta.id, solicitacao.raPassageiro);
  const repetida = solicitacao.tipo === 'Fixa'
    ? ativas.length > 0
    : ativas.some(ativa => ativa.tipo === 'Fixa' || ativa.data === solicitacao.data);

  if (repetida) {
    throw new Error(solicitacao.tipo === 'Fixa' || ativas.some(ativa => ativa.tipo === 'Fixa')
      ? 'Você já tem uma solicitação ativa nesta carona.'
      : 'Você já tem uma solicitação ativa nesta carona para esta data.');
  }

  if (!temVagaPara(oferta, solicitacao)) {
    throw new Error('Não existem vagas disponíveis nesta oferta.');
  }

  const novaSolicitacao = {
    id: dados.solicitacoes.length
      ? Math.max(...dados.solicitacoes.map(item => Number(item.id))) + 1
      : 1,
    idOferta: Number(oferta.id),
    raPassageiro: String(solicitacao.raPassageiro),
    tipo: solicitacao.tipo,
    data: solicitacao.tipo === 'Avulsa' ? solicitacao.data : dataDeHoje(),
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

  if (!temVagaPara(oferta, solicitacao)) {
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
