function inicializarPublicarOferta() {
  const avisoSemAluno = document.getElementById('aviso-sem-aluno');
  const conteudo = document.getElementById('conteudo-publicar-oferta');
  const formulario = document.getElementById('formulario-oferta');

  if (!formulario) {
    return;
  }

  const aluno = obterAlunoAtual();

  if (!aluno) {
    avisoSemAluno.hidden = false;
    conteudo.hidden = true;
    return;
  }

  avisoSemAluno.hidden = true;
  conteudo.hidden = false;

  iniciarFormularioOferta(formulario);

  formulario.addEventListener('submit', async event => {
    event.preventDefault();

    const dadosOferta = lerFormularioOferta(formulario);

    limparTodosErros(formulario);

    const erros = validarOferta(dadosOferta);

    if (erros.length > 0) {
      erros.forEach(erro => {
        mostrarErro(formulario, erro.campo, erro.mensagem);
      });
      return;
    }

    try {
      adicionarOferta({
        ...dadosOferta,
        raMotorista: aluno.ra
      });

      await mostrarModal({
        titulo: 'Carona publicada',
        mensagem: 'Sua oferta foi publicada com sucesso.',
        confirmarTexto: 'Ver ofertas',
        mostrarCancelar: false
      });
      window.location.href = 'ofertas.html';
    } catch (erro) {
      mostrarErro(formulario, 'geral', erro.message);
    }
  });
}

inicializarPublicarOferta();
