
function navegar(nomeTela, parametro = null) {
  const app = document.getElementById('app');
  const links = document.querySelectorAll('[data-tela]');

  // Atualiza o item ativo da navegação.
  links.forEach(link => {
    link.classList.toggle('ativo', link.dataset.tela === nomeTela);
  });

  // Verifica se a tela solicitada existe.
  if (typeof telas[nomeTela] !== 'function') {
    console.error(`A tela "${nomeTela}" não foi encontrada.`);
    return;
  }

  // Limpa o conteúdo atual.
  app.innerHTML = '';

  // Renderiza a tela solicitada.
  const conteudo = parametro !== null
    ? telas[nomeTela](parametro)
    : telas[nomeTela]();

  app.appendChild(conteudo);
}

// Captura os cliques nos links do menu.
document.querySelectorAll('[data-tela]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();
    navegar(link.dataset.tela);
  });
});

// Abre a tela inicial ao carregar o sistema.
navegar('inicio');
