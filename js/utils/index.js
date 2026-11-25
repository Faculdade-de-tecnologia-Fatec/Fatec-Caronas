function escaparHTML(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[caractere]);
}

function preencherOpcoes(select, opcoes, textoVazio, valorSelecionado = '') {
  select.innerHTML = '';
  select.appendChild(new Option(textoVazio, ''));

  opcoes.forEach(opcao => {
    select.appendChild(new Option(opcao.texto, opcao.valor));
  });

  const existe = opcoes.some(opcao => opcao.valor === String(valorSelecionado ?? ''));

  select.value = existe ? String(valorSelecionado) : '';
}

function prepararCamposCurso(formulario, idCursoAtual = '', semestreAtual = '') {
  const selectCurso = formulario.elements.namedItem('curso');
  const selectSemestre = formulario.elements.namedItem('semestre');
  const opcoesCursos = listarCursos().map(curso => ({ valor: String(curso.id), texto: curso.nome }));

  if (!buscarCurso(idCursoAtual) && opcoesCursos.length === 1) {
    idCursoAtual = opcoesCursos[0].valor;
  }

  function atualizarSemestres(semestreSelecionado) {
    const semestres = listarSemestres(selectCurso.value).map(semestre => ({ valor: semestre, texto: semestre }));
    const textoVazio = semestres.length ? 'Selecione o semestre' : 'Escolha o curso primeiro';

    preencherOpcoes(selectSemestre, semestres, textoVazio, semestreSelecionado);
    selectSemestre.disabled = semestres.length === 0;
  }

  preencherOpcoes(selectCurso, opcoesCursos, 'Selecione o curso', idCursoAtual);
  atualizarSemestres(semestreAtual);

  selectCurso.addEventListener('change', () => {
    atualizarSemestres('');
  });
}

function mostrarErro(formulario, campo, mensagem) {
  const elemento = formulario.querySelector(`#erro-${campo}`);

  if (elemento) {
    elemento.textContent = mensagem;
  }
}

function limparErro(formulario, campo) {
  const elemento = formulario.querySelector(`#erro-${campo}`);

  if (elemento) {
    elemento.textContent = '';
  }
}

function limparTodosErros(formulario) {
  formulario.querySelectorAll('.mensagem-erro').forEach(elemento => {
    elemento.textContent = '';
  });
}
