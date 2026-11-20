
function navegar(nomeTela, parametro = null) {
  const app = document.getElementById('app');
  const links = document.querySelectorAll('[data-tela]');

  links.forEach(link => {
    link.classList.toggle('ativo', link.dataset.tela === nomeTela);
  });

  if (telas[nomeTela]) {
    app.innerHTML = '';

    app.appendChild(
      parametro !== null
        ? telas[nomeTela](parametro)
        : telas[nomeTela]()
    );
  }
}

document.querySelectorAll('[data-tela]').forEach(link => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    navegar(link.dataset.tela);
  });
});

navegar('inicio');
