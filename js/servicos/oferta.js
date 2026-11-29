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

  if (pareceEnderecoCompleto(dadosOferta.pontoEncontro)) {
    throw new Error('Use um local público, sem número de casa, apartamento ou CEP.');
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

  dados.solicitacoes.forEach(solicitacao => {
    if (String(solicitacao.idOferta) === String(oferta.id) && ['Pendente', 'Aceita'].includes(solicitacao.status)) {
      solicitacao.status = 'Cancelada';
    }
  });

  salvar();
}

function editarOferta(id, ofertaAtualizada) {
  const oferta = buscarOferta(id);

  if (!oferta) {
    throw new Error('Oferta não encontrada.');
  }

  if (oferta.status !== 'Ativa') {
    throw new Error('Uma oferta cancelada não pode ser editada.');
  }

  const novosDados = montarDadosOferta(ofertaAtualizada);

  if (temAceita(oferta)) {
    const mudouTrajeto = ['sentido', 'dias', 'horarioIda', 'horarioVolta']
      .some(campo => String(novosDados[campo]) !== String(oferta[campo] ?? ''));

    if (mudouTrajeto) {
      throw new Error('Com solicitação aceita não dá para mudar sentido, dias ou horários.');
    }
  }

  const ocupadas = maiorOcupacao(oferta);

  if (novosDados.vagas < ocupadas) {
    throw new Error(`A oferta tem ${ocupadas} ${ocupadas === 1 ? 'vaga ocupada' : 'vagas ocupadas'}. As vagas não podem ficar abaixo disso.`);
  }

  Object.assign(oferta, novosDados);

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

function aceitasDaOferta(oferta) {
  return dados.solicitacoes.filter(
    solicitacao =>
      String(solicitacao.idOferta) === String(oferta.id) &&
      solicitacao.status === 'Aceita'
  );
}

function ocupacaoNaData(oferta, data) {
  return aceitasDaOferta(oferta).filter(solicitacao => {
    if (solicitacao.tipo === 'Fixa') {
      return !(solicitacao.datasCanceladas || []).includes(data);
    }

    return solicitacao.data === data;
  }).length;
}

function maiorOcupacao(oferta) {
  const aceitas = aceitasDaOferta(oferta);
  const fixas = aceitas.filter(solicitacao => solicitacao.tipo === 'Fixa').length;
  const datas = [...new Set(aceitas.filter(solicitacao => solicitacao.tipo !== 'Fixa').map(solicitacao => solicitacao.data))];

  return Math.max(fixas, ...datas.map(data => ocupacaoNaData(oferta, data)));
}

function calcularVagasLivres(idOferta, data) {
  const oferta = buscarOferta(idOferta);

  if (!oferta) {
    return 0;
  }

  const ocupadas = data ? ocupacaoNaData(oferta, data) : maiorOcupacao(oferta);

  return Math.max(0, Number(oferta.vagas) - ocupadas);
}

function horarioEmMinutos(horario) {
  const [horas, minutos] = String(horario || '').split(':').map(Number);
  return horas * 60 + minutos;
}

function horarioDeReferencia(oferta, sentido) {
  if (sentido === 'Volta' || !temIda(oferta)) return oferta.horarioVolta;

  return oferta.horarioIda;
}

function buscarCaronas(filtros = {}) {
  const { sentido, regiao, dia, horario, vagas, raExcluido } = filtros;
  const minutosBusca = horario ? horarioEmMinutos(horario) : null;
  const distancia = oferta => Math.abs(horarioEmMinutos(horarioDeReferencia(oferta, sentido)) - minutosBusca);

  const caronas = dados.ofertas.filter(oferta => {
    const vagasLivres = Math.max(0, ...proximasDatasDaOferta(oferta, 8).map(data => calcularVagasLivres(oferta.id, data)));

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
