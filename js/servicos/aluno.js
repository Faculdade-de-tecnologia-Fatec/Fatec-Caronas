function listarAlunos() {
  return dados.alunos;
}

function buscarAluno(ra) {
  return dados.alunos.find(
    aluno => aluno.ra === String(ra)
  );
}

function validarAluno(dadosAluno, raOriginal = null) {
  const erros = {};

  const campos = ['nome', 'ra', 'semestre', 'contato'];

  campos.forEach(campo => {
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

  const raDuplicado = dados.alunos.some(aluno =>
    aluno.ra === ra && aluno.ra !== String(raOriginal)
  );

  if (ra && raDuplicado) {
    erros.ra = 'Já existe um aluno cadastrado com esse RA.';
  }

  return erros;
}

function adicionarAluno(aluno) {
  const erros = validarAluno(aluno);

  if (Object.keys(erros).length > 0) {
    throw new Error('Dados inválidos para cadastro.');
  }

  const novoAluno = {
    nome: aluno.nome.trim(),
    ra: String(aluno.ra).trim(),
    idCurso: Number(aluno.idCurso),
    semestre: aluno.semestre.trim(),
    contato: aluno.contato.trim()
  };

  dados.alunos.push(novoAluno);
  salvar();

  return novoAluno;
}

function editarAluno(raOriginal, novosDados) {
  const aluno = buscarAluno(raOriginal);

  if (!aluno) {
    throw new Error('Aluno não encontrado.');
  }

  const erros = validarAluno(novosDados, raOriginal);

  if (Object.keys(erros).length > 0) {
    throw new Error('Dados inválidos para edição.');
  }

  const raAntigo = aluno.ra;

  aluno.nome = novosDados.nome.trim();
  aluno.ra = String(novosDados.ra).trim();
  aluno.idCurso = Number(novosDados.idCurso);
  aluno.semestre = novosDados.semestre.trim();
  aluno.contato = novosDados.contato.trim();

  atualizarRaDaSessao(raAntigo, aluno.ra);

  salvar();

  return aluno;
}

function alunoTemVinculoAtivo(ra) {
  const temOfertaAtiva = dados.ofertas.some(oferta =>
    oferta.raMotorista === String(ra) && oferta.status === 'Ativa'
  );

  const temSolicitacaoAtiva = dados.solicitacoes.some(solicitacao =>
    solicitacao.raPassageiro === String(ra) && ['Pendente', 'Aceita'].includes(solicitacao.status)
  );

  return temOfertaAtiva || temSolicitacaoAtiva;
}

function removerAluno(ra) {
  if (alunoTemVinculoAtivo(ra)) {
    throw new Error('Este aluno possui uma carona ativa ou uma solicitação pendente ou aceita.');
  }

  dados.alunos = dados.alunos.filter(
    aluno => aluno.ra !== String(ra)
  );

  encerrarSessaoDoAluno(ra);

  salvar();
}
