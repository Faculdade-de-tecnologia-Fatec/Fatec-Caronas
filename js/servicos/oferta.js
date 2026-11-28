function listarOfertas() {
  return dados.ofertas;
}

function buscarOferta(id) {
  return dados.ofertas.find(
    oferta => String(oferta.id) === String(id)
  );
}

function montarDadosOferta(dadosOferta) {
  const sentido = dadosOferta.sentido;
  const vagas = Number(dadosOferta.vagas);
  const horarioIda = temIda(dadosOferta) ? dadosOferta.horarioIda : '';
  const horarioVolta = temVolta(dadosOferta) ? dadosOferta.horarioVolta : '';

  const completa =
    SENTIDOS_OFERTA.includes(sentido) &&
    dadosOferta.regiao &&
    String(dadosOferta.pontoEncontro || '').trim() &&
    dadosOferta.dias &&
    (!temIda(dadosOferta) || horarioValido(horarioIda)) &&
    (!temVolta(dadosOferta) || horarioValido(horarioVolta)) &&
    dadosOferta.combustivel;

  if (!completa) {
    throw new Error('Preencha todos os campos da oferta.');
  }

  if (!Number.isInteger(vagas) || vagas <= 0) {
    throw new Error('A quantidade de vagas deve ser maior que zero.');
  }

  return {
    sentido,
    regiao: dadosOferta.regiao,
    pontoEncontro: dadosOferta.pontoEncontro.trim(),
    dias: dadosOferta.dias,
    horarioIda,
    horarioVolta,
    vagas,
    combustivel: dadosOferta.combustivel
  };
}

function adicionarOferta(oferta) {
  if (!buscarAluno(oferta.raMotorista)) {
    throw new Error('Somente alunos cadastrados podem publicar ofertas.');
  }

  const dadosOferta = montarDadosOferta(oferta);

  const maiorId = dados.ofertas.reduce((maior, ofertaAtual) => {
    return Math.max(maior, Number(ofertaAtual.id) || 0);
  }, 0);

  const novaOferta = {
    id: maiorId + 1,
    raMotorista: oferta.raMotorista,
    ...dadosOferta,
    status: 'Ativa'
  };

  dados.ofertas.push(novaOferta);

  salvar();

  return novaOferta;
}

function cancelarOferta(id) {
  const oferta = buscarOferta(id);

  if (!oferta) {
    throw new Error('Oferta não encontrada.');
  }

  oferta.status = 'Cancelada';

  salvar();
}

function editarOferta(id, ofertaAtualizada) {
  const oferta = buscarOferta(id);

  if (!oferta) {
    throw new Error('Oferta não encontrada.');
  }

  if (temAceita(oferta)) {
    throw new Error('Não é possível editar uma oferta com solicitações aceitas.');
  }

  Object.assign(oferta, montarDadosOferta(ofertaAtualizada));

  salvar();

  return oferta;
}

function temAceita(oferta) {
  return dados.solicitacoes.some(
    solicitacao =>
      String(solicitacao.idOferta) === String(oferta.id) &&
      solicitacao.status === 'Aceita'
  );
}

function calcularVagasLivres(idOferta) {
  const oferta = buscarOferta(idOferta);

  if (!oferta) {
    return 0;
  }

  const vagasOcupadas = dados.solicitacoes.filter(
    solicitacao =>
      String(solicitacao.idOferta) === String(idOferta) &&
      solicitacao.status === 'Aceita'
  ).length;

  return Math.max(0, Number(oferta.vagas) - vagasOcupadas);
}

function horarioEmMinutos(horario) {
  const [horas, minutos] = String(horario || '').split(':').map(Number);
  return horas * 60 + minutos;
}

function buscarCaronas(filtros = {}) {
  const { sentido, regiao, dia, horario, vagas, raExcluido } = filtros;
  const minutosBusca = horario ? horarioEmMinutos(horario) : null;
  const distancia = oferta => Math.abs(horarioEmMinutos(obterHorario(oferta, sentido)) - minutosBusca);

  const caronas = dados.ofertas.filter(oferta => {
    const vagasLivres = calcularVagasLivres(oferta.id);

    return oferta.status === 'Ativa' &&
      String(oferta.raMotorista) !== String(raExcluido ?? '') &&
      atendeSentido(oferta, sentido) &&
      (!regiao || oferta.regiao === regiao) &&
      ofertaNoDia(oferta, dia) &&
      vagasLivres > 0 &&
      (!vagas || vagasLivres >= Number(vagas)) &&
      (minutosBusca === null || distancia(oferta) <= 120);
  });

  if (minutosBusca !== null) {
    caronas.sort((a, b) => distancia(a) - distancia(b));
  }

  return caronas;
}
