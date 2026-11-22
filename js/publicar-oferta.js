function inicializarPublicarOferta() {
  const avisoSemAluno = document.getElementById('aviso-sem-aluno');
  const conteudo = document.getElementById('conteudo-publicar-oferta');
  const nomeMotorista = document.getElementById('nome-motorista-oferta');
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
  nomeMotorista.textContent = aluno.nome;

  const campoHorario = formulario.elements.namedItem('horarios');

  const horariosPorSentido = {
    'Ida para a FATEC': ['17:30', '18:00', '18:30', '19:00'],
    'Volta da FATEC': ['22:00', '22:30', '23:00']
  };

  formulario.querySelectorAll('input[name="sentido"]').forEach(radio => {
    radio.addEventListener('change', () => {
      const horarios = horariosPorSentido[radio.value] || [];

      campoHorario.innerHTML = `
        <option value="">Selecione um horário</option>
        ${horarios.map(horario => `<option value="${horario}">${horario}</option>`).join('')}
      `;

      campoHorario.disabled = false;
      limparErro(formulario, 'horarios');
    });
  });

  formulario.addEventListener('submit', async event => {
    event.preventDefault();

    const sentidoSelecionado = formulario.querySelector('input[name="sentido"]:checked');

    const dadosOferta = {
      sentido: sentidoSelecionado?.value || '',
      regiao: formulario.elements.namedItem('regiao').value,
      pontoEncontro: formulario.elements.namedItem('pontoEncontro').value.trim(),
      dias: Array.from(
        formulario.querySelectorAll('input[name="dias"]:checked')
      ).map(campo => campo.value).join(', '),
      horarios: campoHorario.value,
      vagas: Number(formulario.elements.namedItem('vagas').value),
      combustivel: formulario.elements.namedItem('combustivel').value
    };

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
        raMotorista: aluno.ra,
        status: 'Ativa'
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
