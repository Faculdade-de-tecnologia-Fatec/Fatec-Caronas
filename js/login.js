const formLogin = document.getElementById('formulario-login');
const campoRa = document.getElementById('ra');
const mensagemErroLogin = document.getElementById('error-message');

function mostrarErroLogin(mensagem) {
  campoRa.classList.add('erro');
  mensagemErroLogin.textContent = mensagem;
  campoRa.focus();
}

function limparErroLogin() {
  campoRa.classList.remove('erro');
  mensagemErroLogin.textContent = '';
}

function entrar(event) {
  event.preventDefault();

  const ra = campoRa.value.trim();

  if (!ra) {
    mostrarErroLogin('Informe seu RA.');
    return;
  }

  if (!buscarAluno(ra)) {
    mostrarErroLogin('RA não encontrado. Confira o número ou faça seu cadastro.');
    return;
  }

  selecionarAlunoAtual(ra);
  window.location.href = 'pages/index.html';
}

if (formLogin) {
  formLogin.addEventListener('submit', entrar);
  campoRa.addEventListener('input', limparErroLogin);
}
