function navegar(nomeTela, parametro = null) {
  const app = document.getElementById('app');

  const links = document.querySelectorAll('[data-tela]');

  links.forEach(link => {
    link.classList.toggle('ativo', link.dataset.tela === nomeTela);
  });

  if (typeof telas[nomeTela] !== 'function') {
    console.error(`A tela "${nomeTela}" não foi encontrada.`);
    return;
  }

  app.innerHTML = '';

  const conteudo = parametro !== null
    ? telas[nomeTela](parametro)
    : telas[nomeTela]();

  app.appendChild(conteudo);
}

document.querySelectorAll('[data-tela]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    navegar(link.dataset.tela);
  });
});

navegar('inicio');