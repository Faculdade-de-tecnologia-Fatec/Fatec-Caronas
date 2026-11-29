function listarAlunos() {
  return dados.alunos;
}

function buscarAluno(ra) {
  return dados.alunos.find(
    aluno => aluno.ra === String(ra)
  );
}

function conferirAluno(aluno, raOriginal = null) {
  const camposPreenchidos = ['nome', 'ra', 'semestre', 'contato']
    .every(campo => String(aluno[campo] ?? '').trim());

  if (!camposPreenchidos || !buscarCurso(aluno.idCurso)) {
    throw new Error('Preencha todos os dados do aluno.');
  }

  const alunoComRa = buscarAluno(String(aluno.ra).trim());

  if (alunoComRa && alunoComRa.ra !== String(raOriginal)) {
    throw new Error('Já existe um aluno cadastrado com esse RA.');
  }
}

function adicionarAluno(aluno) {
  conferirAluno(aluno);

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

  conferirAluno(novosDados, raOriginal);

  const raAntigo = aluno.ra;

  aluno.nome = novosDados.nome.trim();
  aluno.ra = String(novosDados.ra).trim();
  aluno.idCurso = Number(novosDados.idCurso);
  aluno.semestre = novosDados.semestre.trim();
  aluno.contato = novosDados.contato.trim();

  if (raAntigo !== aluno.ra) {
    dados.ofertas.forEach(oferta => {
      if (oferta.raMotorista === raAntigo) oferta.raMotorista = aluno.ra;
    });

    dados.solicitacoes.forEach(solicitacao => {
      if (solicitacao.raPassageiro === raAntigo) solicitacao.raPassageiro = aluno.ra;
    });
  }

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
    throw new Error('A conta não pode ser excluída enquanto você tiver oferta ativa ou solicitação pendente ou aceita.');
  }

  dados.alunos = dados.alunos.filter(
    aluno => aluno.ra !== String(ra)
  );

  encerrarSessaoDoAluno(ra);

  salvar();
}
