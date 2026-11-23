const formLogin = document.querySelector('form');
const botaoEntrar = document.querySelector('button[type="submit"]');

function redirecionarParaInicio(event) {
  event.preventDefault();
  window.location.href = 'pages/index.html';
}

if (formLogin)formLogin.addEventListener('submit', redirecionarParaInicio);

if (botaoEntrar)botaoEntrar.addEventListener('click', redirecionarParaInicio);
