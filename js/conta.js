function inicializarConta() {
  const dadosConta = document.getElementById('dados-conta');

  if (!dadosConta) {
    return;
  }

  const aluno = obterAlunoAtual();

  dadosConta.innerHTML = aluno
    ? `
        <h2>${escaparHTML(aluno.nome)}</h2>
        <p><strong>RA:</strong> ${escaparHTML(aluno.ra)}</p>
        <p><strong>Curso:</strong> ${escaparHTML(nomeCursoDoAluno(aluno))}</p>
        <p><strong>Semestre:</strong> ${escaparHTML(aluno.semestre)}</p>
        <p><strong>Contato:</strong> ${escaparHTML(aluno.contato)}</p>
      `
    : '<p>Nenhum aluno selecionado.</p>';
}

inicializarConta();
