<<<<<<< HEAD
=======

>>>>>>> ff7345d829a0c809c35cc739c3b8f44c555abf0b
function navegar(nomeTela, parametro = null) {
  const app = document.getElementById('app');

  const links = document.querySelectorAll('[data-tela]');

  links.forEach(link => {
    link.classList.toggle('ativo', link.dataset.tela === nomeTela);
  });

<<<<<<< HEAD
  if (typeof telas[nomeTela] !== 'function') {
    console.error(`A tela "${nomeTela}" não foi encontrada.`);
    return;
=======
  if (telas[nomeTela]) {
    app.innerHTML = '';

    app.appendChild(
      parametro !== null
        ? telas[nomeTela](parametro)
        : telas[nomeTela]()
    );
>>>>>>> ff7345d829a0c809c35cc739c3b8f44c555abf0b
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