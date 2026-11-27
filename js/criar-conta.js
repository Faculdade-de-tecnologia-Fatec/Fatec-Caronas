function inicializarCriarConta() {
  const form = document.getElementById('formulario-aluno');
  const botaoCriar = document.getElementById('botao-criar-conta');
  const campos = ['nome', 'ra', 'curso', 'semestre', 'contato'];

  if (!form) {
    return;
  }

  prepararCamposCurso(form);

  form.addEventListener('submit', event => {
    event.preventDefault();

    if (botaoCriar.disabled) {
      return;
    }

    const dadosFormulario = {
      nome: form.elements.namedItem('nome').value.trim(),
      ra: form.elements.namedItem('ra').value.trim(),
      idCurso: form.elements.namedItem('curso').value,
      semestre: form.elements.namedItem('semestre').value.trim(),
      contato: form.elements.namedItem('contato').value.trim()
    };

    const erros = validarAluno(dadosFormulario) || {};

    campos.forEach(campo => {
      const input = form.elements.namedItem(campo);
      const mensagem = document.getElementById(`erro-${campo}`);
      const mensagemErro = erros[campo] || '';

      input.classList.toggle('formulario_input--erro', Boolean(mensagemErro));
      mensagem.classList.toggle('formulario_mensagem--erro', Boolean(mensagemErro));
      mensagem.textContent = mensagemErro;
    });

    const primeiroErro = campos.find(campo => erros[campo]);

    if (primeiroErro) {
      form.elements.namedItem(primeiroErro).focus();
      return;
    }

    botaoCriar.disabled = true;

    try {
      adicionarAluno(dadosFormulario);
      selecionarAlunoAtual(dadosFormulario.ra);
      window.location.href = 'index.html';
    } catch (erro) {
      botaoCriar.disabled = false;
      mostrarModal({
        titulo: 'Não foi possível concluir o cadastro',
        mensagem: erro.message,
        confirmarTexto: 'Entendi',
        mostrarCancelar: false
      });
    }
  });
}

inicializarCriarConta();
