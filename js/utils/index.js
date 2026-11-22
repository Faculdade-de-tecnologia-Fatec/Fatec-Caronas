function escaparHTML(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[caractere]);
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
