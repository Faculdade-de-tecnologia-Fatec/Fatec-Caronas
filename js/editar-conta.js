const CAMPOS_ALUNO = ['nome', 'ra', 'curso', 'semestre', 'contato'];

function lerFormularioAluno(form) {
  return {
    nome: form.elements.namedItem('nome').value.trim(),
    ra: form.elements.namedItem('ra').value.trim(),
    idCurso: form.elements.namedItem('curso').value,
    semestre: form.elements.namedItem('semestre').value.trim(),
    contato: form.elements.namedItem('contato').value.trim()
  };
}

function mostrarErrosAluno(form, erros) {
  CAMPOS_ALUNO.forEach(campo => {
    const mensagemErro = erros[campo] || '';
    const mensagem = document.getElementById(`erro-${campo}`);

    form.elements.namedItem(campo).classList.toggle('formulario_input--erro', Boolean(mensagemErro));
    mensagem.classList.toggle('formulario_mensagem--erro', Boolean(mensagemErro));
    mensagem.textContent = mensagemErro;
  });

  const primeiroErro = CAMPOS_ALUNO.find(campo => erros[campo]);

  if (primeiroErro) {
    form.elements.namedItem(primeiroErro).focus();
  }

  return !primeiroErro;
}

function inicializarEditarConta() {
  const form = document.getElementById('formulario-aluno');
  const aluno = obterAlunoAtual();

  if (!form || !aluno) {
    return;
  }

  form.elements.namedItem('nome').value = aluno.nome;
  form.elements.namedItem('ra').value = aluno.ra;
  form.elements.namedItem('contato').value = aluno.contato;

  prepararCamposCurso(form, aluno.idCurso, aluno.semestre);

  form.addEventListener('submit', evento => {
    evento.preventDefault();

    const dadosFormulario = lerFormularioAluno(form);

    if (!mostrarErrosAluno(form, validarAluno(dadosFormulario, aluno.ra))) {
      return;
    }

    try {
      editarAluno(aluno.ra, dadosFormulario);
      window.location.href = 'conta.html';
    } catch (erro) {
      mostrarModal({
        titulo: 'Não foi possível salvar',
        mensagem: erro.message,
        confirmarTexto: 'Entendi',
        mostrarCancelar: false
      });
    }
  });
}

inicializarEditarConta();
