function inicializarCadastroAluno() {
  const params = new URLSearchParams(window.location.search);
  const raOriginal = params.get('ra');
  const secaoNaoEncontrado = document.getElementById('aluno-nao-encontrado');
  const secaoFormulario = document.getElementById('secao-formulario-aluno');
  const titulo = document.getElementById('titulo-formulario-aluno');
  const subtitulo = document.getElementById('subtitulo-formulario-aluno');
  const botaoSalvar = document.getElementById('botao-salvar-aluno');
  const form = document.getElementById('formulario-aluno');

  if (!form) {
    return;
  }

  const aluno = raOriginal ? buscarAluno(raOriginal) : null;

  if (raOriginal && !aluno) {
    secaoNaoEncontrado.hidden = false;
    secaoFormulario.hidden = true;
    return;
  }

  if (aluno) {
    titulo.textContent = 'Editar aluno';
    subtitulo.textContent = 'Atualize suas informações cadastrais.';
    botaoSalvar.textContent = 'Salvar alterações';

    form.elements.namedItem('nome').value = aluno.nome || '';
    form.elements.namedItem('ra').value = aluno.ra || '';
    form.elements.namedItem('curso').value = aluno.curso || '';
    form.elements.namedItem('semestre').value = aluno.semestre || '';
    form.elements.namedItem('contato').value = aluno.contato || '';
  }

  form.addEventListener('submit', event => {
    event.preventDefault();

    const dadosFormulario = {
      nome: form.elements.namedItem('nome').value.trim(),
      ra: form.elements.namedItem('ra').value.trim(),
      curso: form.elements.namedItem('curso').value.trim(),
      semestre: form.elements.namedItem('semestre').value.trim(),
      contato: form.elements.namedItem('contato').value.trim()
    };

    const erros = validarAluno(dadosFormulario, raOriginal) || {};
    const campos = ['nome', 'ra', 'curso', 'semestre', 'contato'];

    campos.forEach(campo => {
      const input = form.elements.namedItem(campo);
      const mensagem = document.getElementById(`erro-${campo}`);

      input.classList.remove('formulario_input--erro');
      mensagem.classList.remove('formulario_mensagem--erro');
      mensagem.textContent = '';
    });

    campos.forEach(campo => {
      const mensagemErro = erros[campo];

      if (mensagemErro) {
        const input = form.elements.namedItem(campo);
        const mensagem = document.getElementById(`erro-${campo}`);

        input.classList.add('formulario_input--erro');
        mensagem.classList.add('formulario_mensagem--erro');
        mensagem.textContent = mensagemErro;
      }
    });

    if (Object.values(erros).some(Boolean)) {
      return;
    }

    try {
      if (aluno) {
        editarAluno(raOriginal, dadosFormulario);
      } else {
        adicionarAluno(dadosFormulario);
      }

      window.location.href = '../pages/alunos.html';
    } catch (erro) {
      mostrarModal({
        titulo: 'Não foi possível salvar o aluno',
        mensagem: erro.message,
        confirmarTexto: 'Entendi',
        mostrarCancelar: false
      });
    }
  });
}

inicializarCadastroAluno();
