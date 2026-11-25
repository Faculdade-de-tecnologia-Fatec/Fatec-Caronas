function inicializarConta() {
  const dadosConta = document.getElementById('dados-conta');
  const botaoSair = document.getElementById('botao-sair');

  if (!dadosConta) {
    return;
  }

  const aluno = obterAlunoAtual();

  if (!aluno) {
    return;
  }

  dadosConta.innerHTML = `
    <h2>${escaparHTML(aluno.nome)}</h2>
    <p><strong>RA:</strong> ${escaparHTML(aluno.ra)}</p>
    <p><strong>Curso:</strong> ${escaparHTML(nomeCursoDoAluno(aluno))}</p>
    <p><strong>Semestre:</strong> ${escaparHTML(aluno.semestre)}</p>
    <p><strong>Contato:</strong> ${escaparHTML(aluno.contato)}</p>
  `;

  botaoSair.addEventListener('click', () => {
    sairDoSistema();
    window.location.replace('../index.html');
  });
}

inicializarConta();
