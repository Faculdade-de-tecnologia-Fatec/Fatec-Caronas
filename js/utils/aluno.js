function listarSemestres(idCurso) {
  const curso = buscarCurso(idCurso);

  if (!curso) {
    return [];
  }

  return Array.from({ length: curso.semestres }, (_, indice) => `${indice + 1}º semestre`);
}

function nomeCursoDoAluno(aluno) {
  const curso = buscarCurso(aluno.idCurso);

  return curso ? curso.nome : 'Curso não informado';
}

function siglaDoCurso(aluno) {
  const nome = nomeCursoDoAluno(aluno);
  const sigla = nome.split(/\s+/).filter(parte => /^[A-ZÀ-Ö]/.test(parte)).map(parte => parte.charAt(0)).join('');

  return sigla.length > 1 ? sigla : nome;
}

function obterIniciais(nome) {
  return String(nome || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(parte => parte.charAt(0).toUpperCase())
    .join('');
}
