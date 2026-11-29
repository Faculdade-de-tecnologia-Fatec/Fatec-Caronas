function listarCursos() {
  return dados.cursos;
}

function buscarCurso(idCurso) {
  return dados.cursos.find(curso => String(curso.id) === String(idCurso));
}
