const componentsBaseUrl = new URL('../components/', document.currentScript.src);
const navMobileHTML = `
  <nav class="nav-mobile">
    <a href="../pages/index.html" class="nav-mobile_link" data-pagina="inicio">
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M13.75 19.25v-7.33a.92.92 0 0 0-.92-.92H9.17a.92.92 0 0 0-.92.92v7.33M2.75 9.17a3.67 3.67 0 0 1 1.2-2.7l5.87-5.03a1.83 1.83 0 0 1 2.36 0l5.87 5.03a3.67 3.67 0 0 1 1.2 2.7v8.25a1.83 1.83 0 0 1-1.83 1.83H4.58a1.83 1.83 0 0 1-1.83-1.83V9.17Z"/></svg>
      <span>Início</span>
    </a>
    <a href="../pages/ofertas.html" class="nav-mobile_link" data-pagina="ofertas">
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M19.25 7.33 17.42 9.17H4.58L2.75 7.33M4.58 9.17l1.38-3.43a2.75 2.75 0 0 1 2.56-1.16h5.84a2.75 2.75 0 0 1 2.56 1.16l1.38 3.43M4.58 9.17a1.83 1.83 0 0 0-1.83 1.83v3.67a1.83 1.83 0 0 0 1.83 1.83h12.84A1.83 1.83 0 0 0 19.25 14.67V11a1.83 1.83 0 0 0-1.83-1.83M6.42 12.83h.01M15.58 12.83h.01"/></svg>
      <span>Ofertas</span>
    </a>
    <a href="../pages/solicitacoes.html" class="nav-mobile_link" data-pagina="solicitacoes">
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M11.92 4.58h6.42c1.01 0 1.83.82 1.83 1.83v1.84a2.75 2.75 0 0 0 0 5.5v1.83c0 1.01-.82 1.83-1.83 1.83h-6.42M11.92 4.58H3.67c-1.01 0-1.83.82-1.83 1.83v1.84a2.75 2.75 0 0 1 0 5.5v1.83c0 1.01.82 1.83 1.83 1.83h8.25M11.92 4.58v1.84m0 3.66v1.84m0 3.66v1.84"/></svg>
      <span>Solicitações</span>
    </a>
    <a href="../pages/alunos.html" class="nav-mobile_link" data-pagina="alunos">
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="8.25" cy="7.33" r="3.21"/><path d="M2.75 19.25v-1.83a5.5 5.5 0 0 1 11 0v1.83M15.58 4.58a3.21 3.21 0 0 1 0 5.5M19.25 19.25v-1.83a5.5 5.5 0 0 0-3.67-5.18"/></svg>
      <span>Alunos</span>
    </a>
  </nav>`;

function obterPaginaAtual() {
  const arquivo = window.location.pathname.split('/').pop() || 'index.html';
  const paginas = {
    'index.html': 'inicio',
    'ofertas.html': 'ofertas',
    'publicar-oferta.html': 'ofertas',
    'solicitacoes.html': 'solicitacoes',
    'alunos.html': 'alunos',
    'cadastro-aluno.html': 'alunos',
    'conta.html': 'conta',
    'resultados.html': 'inicio',
    'pesquisa.html': 'inicio',
    'detalhe.html': 'inicio'
  };

  return paginas[arquivo];
}

function ativarNavegacao() {
  const paginaAtual = obterPaginaAtual();

  document.querySelectorAll('.nav_link, .nav-mobile_link, .cabecalho_conta').forEach(link => {
    link.classList.toggle('ativo', link.dataset.pagina === paginaAtual);
  });
}

function mostrarAlunoNoCabecalho() {
  const aluno = obterAlunoAtual();
  const nome = document.querySelector('.cabecalho_conta-nome');
  const conta = document.querySelector('.cabecalho_conta');

  if (!aluno || !nome || !conta) {
    return;
  }

  const partes = aluno.nome.trim().split(/\s+/);
  const nomeCurto = partes.length > 1 ? `${partes[0]} ${partes[partes.length - 1]}` : partes[0];

  nome.textContent = nomeCurto;
  conta.title = aluno.nome;
  conta.setAttribute('aria-label', `Minha conta: ${aluno.nome}`);
}

async function loadComponents() {
    const opcoesDeFetch = { cache: 'no-store' };
    const header = await fetch(new URL('header.html', componentsBaseUrl), opcoesDeFetch);
    const footer = await fetch(new URL('footer.html', componentsBaseUrl), opcoesDeFetch);

    const headerHTML = await header.text();
    const footerHTML = await footer.text();

    document.querySelector('#header').innerHTML = headerHTML;
    document.querySelector('#footer').innerHTML = footerHTML;
    document.querySelector('#nav-mobile').innerHTML = navMobileHTML;
    mostrarAlunoNoCabecalho();
    ativarNavegacao();
}

loadComponents();
