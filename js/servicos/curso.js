function listarCursos() {
  return dados.cursos;
}

function buscarCurso(idCurso) {
  return dados.cursos.find(curso => String(curso.id) === String(idCurso));
}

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
