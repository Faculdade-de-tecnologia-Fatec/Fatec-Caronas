const SENTIDOS_OFERTA = ['Ida', 'Volta', 'Ida e volta'];

function listarOfertas() {
  return dados.ofertas;
}

function buscarOferta(id) {
  return dados.ofertas.find(
    oferta => String(oferta.id) === String(id)
  );
}

function temIda(oferta) {
  return oferta.sentido === 'Ida' || oferta.sentido === 'Ida e volta';
}

function temVolta(oferta) {
  return oferta.sentido === 'Volta' || oferta.sentido === 'Ida e volta';
}

function horarioValido(horario) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(horario || ''));
}

function voltaDepoisDaIda(horarioIda, horarioVolta) {
  if (horarioVolta > horarioIda) return true;

  return horarioVolta < '05:00' && horarioIda >= '12:00';
}

function validarOferta(dadosOferta) {
  const erros = [];

  if (!SENTIDOS_OFERTA.includes(dadosOferta.sentido)) {
    erros.push({
      campo: 'sentido',
      mensagem: 'Selecione o sentido da carona.'
    });
  }

  if (!dadosOferta.regiao) {
    erros.push({
      campo: 'regiao',
      mensagem: 'Selecione uma região.'
    });
  }

  if (!dadosOferta.pontoEncontro ||
      !dadosOferta.pontoEncontro.trim()) {
    erros.push({
      campo: 'pontoEncontro',
      mensagem: 'Informe o ponto aproximado de encontro.'
    });
  }

  if (!dadosOferta.dias ||
      (Array.isArray(dadosOferta.dias) &&
       dadosOferta.dias.length === 0)) {
    erros.push({
      campo: 'dias',
      mensagem: 'Selecione pelo menos um dia da semana.'
    });
  }

  if (temIda(dadosOferta) && !horarioValido(dadosOferta.horarioIda)) {
    erros.push({
      campo: 'horarioIda',
      mensagem: 'Informe o horário de ida.'
    });
  }

  if (temVolta(dadosOferta) && !horarioValido(dadosOferta.horarioVolta)) {
    erros.push({
      campo: 'horarioVolta',
      mensagem: 'Informe o horário de volta.'
    });
  } else if (
    dadosOferta.sentido === 'Ida e volta' &&
    horarioValido(dadosOferta.horarioIda) &&
    !voltaDepoisDaIda(dadosOferta.horarioIda, dadosOferta.horarioVolta)
  ) {
    erros.push({
      campo: 'horarioVolta',
      mensagem: 'O horário de volta precisa ser depois do horário de ida.'
    });
  }

  const quantidadeVagas = Number(dadosOferta.vagas);

  if (!Number.isInteger(quantidadeVagas) || quantidadeVagas <= 0) {
    erros.push({
      campo: 'vagas',
      mensagem: 'A quantidade de vagas deve ser maior que zero.'
    });
  }

  if (!dadosOferta.combustivel) {
    erros.push({
      campo: 'combustivel',
      mensagem: 'Selecione uma opção de combustível.'
    });
  }

  return erros;
}

function montarDadosOferta(dadosOferta) {
  return {
    sentido: dadosOferta.sentido,
    regiao: dadosOferta.regiao,
    pontoEncontro: dadosOferta.pontoEncontro.trim(),
    dias: dadosOferta.dias,
    horarioIda: temIda(dadosOferta) ? dadosOferta.horarioIda : '',
    horarioVolta: temVolta(dadosOferta) ? dadosOferta.horarioVolta : '',
    vagas: Number(dadosOferta.vagas),
    combustivel: dadosOferta.combustivel
  };
}

function adicionarOferta(oferta) {
  if (!buscarAluno(oferta.raMotorista)) {
    throw new Error('Somente alunos cadastrados podem publicar ofertas.');
  }

  const erros = validarOferta(oferta);

  if (erros.length > 0) {
    throw new Error(erros[0].mensagem);
  }

  const maiorId = dados.ofertas.reduce((maior, ofertaAtual) => {
    return Math.max(maior, Number(ofertaAtual.id) || 0);
  }, 0);

  const novaOferta = {
    id: maiorId + 1,
    raMotorista: oferta.raMotorista,
    ...montarDadosOferta(oferta),
    status: 'Ativa'
  };

  dados.ofertas.push(novaOferta);

  salvar();

  return novaOferta;
}

function removerOferta(id) {
  dados.ofertas = dados.ofertas.filter(
    oferta => String(oferta.id) !== String(id)
  );

  salvar();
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

  const erros = validarOferta(ofertaAtualizada);

  if (erros.length > 0) {
    throw new Error(erros[0].mensagem);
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

function obterSentido(oferta) {
  const rotulos = {
    'Ida': '↗ Ida',
    'Volta': '↙ Volta',
    'Ida e volta': '↕ Ida e volta'
  };

  return rotulos[oferta.sentido] || null;
}

function obterTrajeto(oferta, sentidoBuscado) {
  const volta = oferta.sentido === 'Volta' ||
    (oferta.sentido === 'Ida e volta' && sentidoBuscado === 'Volta');

  if (volta) {
    return { origem: 'FATEC', destino: oferta.regiao };
  }

  return { origem: oferta.regiao, destino: 'FATEC' };
}

function atendeSentido(oferta, sentidoBuscado) {
  if (!sentidoBuscado) return true;
  if (sentidoBuscado === 'Ida') return temIda(oferta);
  if (sentidoBuscado === 'Volta') return temVolta(oferta);

  return oferta.sentido === sentidoBuscado;
}

function obterHorario(oferta, sentidoBuscado) {
  if (sentidoBuscado === 'Ida' && temIda(oferta)) return oferta.horarioIda;
  if (sentidoBuscado === 'Volta' && temVolta(oferta)) return oferta.horarioVolta;

  return [oferta.horarioIda, oferta.horarioVolta].filter(Boolean).join(' · ');
}

function descreverHorarios(oferta) {
  const partes = [];

  if (temIda(oferta)) partes.push(`ida ${oferta.horarioIda}`);
  if (temVolta(oferta)) partes.push(`volta ${oferta.horarioVolta}`);

  return partes.join(' · ');
}

function descreverOferta(oferta) {
  const { origem, destino } = obterTrajeto(oferta);

  return `${origem} → ${destino} · ${descreverHorarios(oferta)}`;
}

function normalizarDia(texto) {
  return String(texto || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/-feira/g, '');
}

function ofertaNoDia(oferta, dia) {
  if (!dia) return true;

  const pesquisa = normalizarDia(dia);
  const diasOferta = oferta.dias;

  if (Array.isArray(diasOferta)) {
    return diasOferta.map(normalizarDia).includes(pesquisa);
  }

  const dias = normalizarDia(diasOferta);

  if (dias === 'todos os dias') {
    return true;
  }

  if (dias === 'segunda a sexta') {
    return ['segunda', 'terca', 'quarta', 'quinta', 'sexta'].includes(pesquisa);
  }

  return dias
    .split(/[,;]|\s+e\s+/)
    .map(normalizarDia)
    .includes(pesquisa);
}
