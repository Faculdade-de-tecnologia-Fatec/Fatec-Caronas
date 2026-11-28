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
    <a href="../pages/conta.html" class="nav-mobile_link" data-pagina="conta">
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="9.17"/><circle cx="11" cy="9.17" r="3.67"/><path d="M5.5 17.65a6.42 6.42 0 0 1 11 0"/></svg>
      <span>Conta</span>
    </a>
  </nav>`;

function obterPaginaAtual() {
  const arquivo = window.location.pathname.split('/').pop() || 'index.html';
  const paginas = {
    'index.html': 'inicio',
    'ofertas.html': 'ofertas',
    'publicar-oferta.html': 'ofertas',
    'solicitacoes.html': 'solicitacoes',
    'conta.html': 'conta',
    'editar-conta.html': 'conta',
    'editar-oferta.html': 'ofertas',
    'solicitacoes-recebidas.html': 'ofertas',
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

async function carregarComponente(arquivo, seletorDestino, seletorConteudo) {
    const resposta = await fetch(new URL(arquivo, componentsBaseUrl), { cache: 'no-store' });
    const documento = new DOMParser().parseFromString(await resposta.text(), 'text/html');
    const conteudo = documento.querySelector(seletorConteudo);
    const destino = document.querySelector(seletorDestino);

    if (destino && conteudo) {
        destino.replaceChildren(conteudo);
    }
}

async function loadComponents() {
    await Promise.all([
        carregarComponente('header.html', '#header', 'header'),
        carregarComponente('footer.html', '#footer', 'footer')
    ]);

    document.querySelector('#nav-mobile').innerHTML = navMobileHTML;
    mostrarAlunoNoCabecalho();
    ativarNavegacao();
}

loadComponents();
