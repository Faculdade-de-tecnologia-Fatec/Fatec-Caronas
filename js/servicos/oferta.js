function listarOfertas() {
  return dados.ofertas;
}

function buscarOferta(id) {
  return dados.ofertas.find(
    oferta => String(oferta.id) === String(id)
  );
}

function validarOferta(dadosOferta) {
  const erros = [];

  if (!dadosOferta.sentido) {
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

  if (!dadosOferta.horarios) {
    erros.push({
      campo: 'horarios',
      mensagem: 'Selecione um horário.'
    });
  }

  if (
    dadosOferta.vagas === '' ||
    dadosOferta.vagas === null ||
    dadosOferta.vagas === undefined ||
    Number(dadosOferta.vagas) <= 0
  ) {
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

function adicionarOferta(oferta) {
  if (!buscarAluno(oferta.raMotorista)) {
    throw new Error('Somente alunos cadastrados podem publicar ofertas.');
  }

  if (
    !oferta.sentido ||
    !oferta.regiao ||
    !oferta.pontoEncontro ||
    !oferta.dias ||
    !oferta.horarios ||
    !oferta.combustivel
  ) {
    throw new Error('Preencha todos os campos da oferta.');
  }
  const quantidadeVagas = Number(oferta.vagas);

  if (!Number.isInteger(quantidadeVagas) || quantidadeVagas <= 0) {
    throw new Error('A quantidade de vagas deve ser maior que zero.');
  }

  const maiorId = dados.ofertas.reduce((maior, ofertaAtual) => {
  return Math.max(maior, Number(ofertaAtual.id) || 0);
}, 0);

const novaOferta = {
  ...oferta,
  id: maiorId + 1,
  vagas: Number(oferta.vagas),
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
    throw new Error("Oferta não encontrada.");
  }

  oferta.status = "Cancelada";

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

  if (!ofertaAtualizada.sentido || !ofertaAtualizada.regiao || !ofertaAtualizada.vagas) {
    throw new Error('Preencha os dados obrigatórios da oferta.');
  }

  Object.assign(oferta, {
    ...ofertaAtualizada,
    id: oferta.id,
    raMotorista: oferta.raMotorista,
    vagas: Number(ofertaAtualizada.vagas)
  });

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
  const [origem, destino] = oferta.sentido
    .split('→')
    .map(local => local.trim().toLowerCase());

  if (destino?.includes('fatec')) return '↗ Ida';
  if (origem?.includes('fatec')) return '↙ Volta';

  return null;
}