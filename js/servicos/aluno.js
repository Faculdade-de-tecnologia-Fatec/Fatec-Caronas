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

  const campos = ['nome', 'ra', 'curso', 'semestre', 'contato'];

  campos.forEach(campo => {
    if (!String(dadosAluno[campo] ?? '').trim()) {
      erros[campo] = 'Este campo é obrigatório.';
    }
  });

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
    curso: aluno.curso.trim(),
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
  aluno.curso = novosDados.curso.trim();
  aluno.semestre = novosDados.semestre.trim();
  aluno.contato = novosDados.contato.trim();

  atualizarRaDaSessao(raAntigo, aluno.ra);

  salvar();

  return aluno;
}

function removerAluno(ra) {
  dados.alunos = dados.alunos.filter(
    aluno => aluno.ra !== String(ra)
  );

  salvar();
}
