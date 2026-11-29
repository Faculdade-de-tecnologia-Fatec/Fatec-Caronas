function validarAluno(dadosAluno, raOriginal = null) {
  const erros = {};

  ['nome', 'ra', 'semestre', 'contato'].forEach(campo => {
    if (!String(dadosAluno[campo] ?? '').trim()) {
      erros[campo] = 'Este campo é obrigatório.';
    }
  });

  const idCurso = String(dadosAluno.idCurso ?? '').trim();
  const semestre = String(dadosAluno.semestre ?? '').trim();

  if (!idCurso) {
    erros.curso = 'Este campo é obrigatório.';
  } else if (!buscarCurso(idCurso)) {
    erros.curso = 'Escolha um curso da lista.';
  } else if (semestre && !listarSemestres(idCurso).includes(semestre)) {
    erros.semestre = 'Escolha um semestre da lista.';
  }

  const ra = String(dadosAluno.ra ?? '').trim();
  const alunoComRa = ra ? buscarAluno(ra) : null;

  if (alunoComRa && alunoComRa.ra !== String(raOriginal)) {
    erros.ra = 'Já existe um aluno cadastrado com esse RA.';
  }

  return erros;
}

function validarOferta(dadosOferta) {
  const erros = [];

  if (!SENTIDOS_OFERTA.includes(dadosOferta.sentido)) {
    erros.push({ campo: 'sentido', mensagem: 'Selecione o sentido da carona.' });
  }

  if (!dadosOferta.regiao) {
    erros.push({ campo: 'regiao', mensagem: 'Selecione uma região.' });
  }

  if (!String(dadosOferta.pontoEncontro || '').trim()) {
    erros.push({ campo: 'pontoEncontro', mensagem: 'Informe o ponto aproximado de encontro.' });
  } else if (pareceEnderecoCompleto(dadosOferta.pontoEncontro)) {
    erros.push({ campo: 'pontoEncontro', mensagem: 'Use um local público, sem número de casa, apartamento ou CEP.' });
  }

  if (!dadosOferta.dias || (Array.isArray(dadosOferta.dias) && dadosOferta.dias.length === 0)) {
    erros.push({ campo: 'dias', mensagem: 'Selecione pelo menos um dia da semana.' });
  }

  if (temIda(dadosOferta) && !horarioValido(dadosOferta.horarioIda)) {
    erros.push({ campo: 'horarioIda', mensagem: 'Informe o horário de ida.' });
  }

  if (temVolta(dadosOferta) && !horarioValido(dadosOferta.horarioVolta)) {
    erros.push({ campo: 'horarioVolta', mensagem: 'Informe o horário de volta.' });
  } else if (
    dadosOferta.sentido === 'Ida e volta' &&
    horarioValido(dadosOferta.horarioIda) &&
    !voltaDepoisDaIda(dadosOferta.horarioIda, dadosOferta.horarioVolta)
  ) {
    erros.push({ campo: 'horarioVolta', mensagem: 'O horário de volta precisa ser depois do horário de ida.' });
  }

  const quantidadeVagas = Number(dadosOferta.vagas);

  if (!Number.isInteger(quantidadeVagas) || quantidadeVagas <= 0) {
    erros.push({ campo: 'vagas', mensagem: 'A quantidade de vagas deve ser maior que zero.' });
  }

  if (!dadosOferta.combustivel) {
    erros.push({ campo: 'combustivel', mensagem: 'Selecione uma opção de combustível.' });
  }

  return erros;
}
