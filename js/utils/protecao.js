function protegerPagina() {
  if (!obterAlunoAtual()) {
    window.location.replace('../index.html');
  }
}

protegerPagina();
