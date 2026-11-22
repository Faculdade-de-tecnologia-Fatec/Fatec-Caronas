const ALUNOS_POR_PAGINA = 10;

function inicializarAlunos() {
  let paginaAtual = 1;
  let termoBusca = '';
  const campoBusca = document.getElementById('campo-busca');
  const formBusca = document.getElementById('form-busca');
  const listaAlunos = document.getElementById('lista-alunos');
  const totalAlunos = document.getElementById('total-alunos');
  const infoExibicao = document.getElementById('info-exibicao');
  const infoPagina = document.getElementById('info-pagina');
  const botaoAnterior = document.getElementById('pagina-anterior');
  const botaoSeguinte = document.getElementById('pagina-seguinte');

  if (!listaAlunos) return;

  function normalizar(texto) {
    return String(texto ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  }

  function iniciais(nome) {
    const partes = String(nome).trim().split(/\s+/);
    return `${partes[0]?.[0] || ''}${partes.length > 1 ? partes.at(-1)[0] : ''}`.toUpperCase();
  }

  function filtrarAlunos() {
    const termo = normalizar(termoBusca);
    return termo
      ? listarAlunos().filter(aluno => normalizar(aluno.nome).includes(termo) || normalizar(aluno.ra).includes(termo))
      : listarAlunos();
  }

  function criarLinha(aluno) {
    return `
      <article class="tabela_linha">
        <div class="aluno">
          <span class="aluno_iniciais">${escaparHTML(iniciais(aluno.nome))}</span>
          <div><p class="aluno_nome">${escaparHTML(aluno.nome)}</p><p class="aluno_detalhe">Perfil acadêmico</p></div>
        </div>
        <span class="tabela_celula" data-rotulo="RA acadêmico">${escaparHTML(aluno.ra)}</span>
        <span class="tabela_celula" data-rotulo="Curso">${escaparHTML(aluno.curso)} · ${escaparHTML(aluno.semestre)}</span>
        <span class="tabela_celula tabela_celula--contato">${escaparHTML(aluno.contato)}</span>
        <div class="tabela_acoes">
          <a class="acao" href="cadastro-aluno.html?ra=${encodeURIComponent(aluno.ra)}">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M11 2.5 13.5 5l-8 8H3v-2.5l8-8Z"/></svg>
            Editar
          </a>
          <button class="acao" type="button" data-excluir="${escaparHTML(aluno.ra)}">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 4.5h10M6.5 4.5V3h3v1.5M4.5 4.5 5 13h6l.5-8.5M7 7v4m2-4v4"/></svg>
            Excluir
          </button>
        </div>
      </article>`;
  }

  function mostrarAlunos() {
    const alunos = filtrarAlunos();
    const totalPaginas = Math.max(1, Math.ceil(alunos.length / ALUNOS_POR_PAGINA));
    if (paginaAtual > totalPaginas) paginaAtual = totalPaginas;
    const alunosDaPagina = alunos.slice((paginaAtual - 1) * ALUNOS_POR_PAGINA, paginaAtual * ALUNOS_POR_PAGINA);
    totalAlunos.textContent = termoBusca
      ? (alunos.length === 1 ? '1 aluno encontrado' : `${alunos.length} alunos encontrados`)
      : (alunos.length === 1 ? '1 aluno cadastrado' : `${alunos.length} alunos cadastrados`);
    listaAlunos.innerHTML = alunosDaPagina.length
      ? alunosDaPagina.map(criarLinha).join('')
      : `<p class="tabela_vazio">${termoBusca ? 'Nenhum aluno encontrado para essa busca.' : 'Nenhum aluno cadastrado ainda.'}</p>`;
    infoExibicao.textContent = `Exibindo ${alunosDaPagina.length} de ${alunos.length} alunos`;
    infoPagina.textContent = `Página ${paginaAtual} de ${totalPaginas}`;
    botaoAnterior.disabled = paginaAtual === 1;
    botaoSeguinte.disabled = paginaAtual === totalPaginas;
  }

  async function solicitarExclusao(ra) {
    const aluno = buscarAluno(ra);
    if (!aluno) return;
    const confirmar = await mostrarModal({
      titulo: 'Excluir este aluno?',
      mensagem: 'O perfil será removido da lista de alunos. Esta ação não pode ser desfeita.',
      resumo: `${aluno.nome} · ${aluno.curso} · ${aluno.semestre} · ${aluno.ra}`,
      confirmarTexto: 'Sim, excluir aluno', cancelarTexto: 'Voltar', tipo: 'perigo'
    });
    if (!confirmar) return;

    const dados = JSON.parse(localStorage.getItem(CHAVE_DADOS));
    const solicitacaoVinculada = dados.solicitacoes.find(solicitacao => solicitacao.raPassageiro === ra);
    const ofertaVinculada = dados.ofertas.find(oferta => oferta.raMotorista === ra);
    if (ofertaVinculada || (solicitacaoVinculada && ['Pendente', 'Aceita'].includes(solicitacaoVinculada.status))) {
      await mostrarModal({
        titulo: 'Não é possível excluir',
        mensagem: 'Este aluno possui uma carona ou solicitação ativa vinculada.',
        confirmarTexto: 'Entendi', mostrarCancelar: false
      });
      return;
    }
    localStorage.removeItem(CHAVE_ALUNO_ATUAL);
    removerAluno(ra);
    mostrarAlunos();
  }

  formBusca.addEventListener('submit', evento => {
    evento.preventDefault(); termoBusca = campoBusca.value; paginaAtual = 1; mostrarAlunos();
  });
  listaAlunos.addEventListener('click', evento => {
    const botaoExcluir = evento.target.closest('[data-excluir]');
    if (botaoExcluir) solicitarExclusao(botaoExcluir.dataset.excluir);
  });
  botaoAnterior.addEventListener('click', () => { paginaAtual--; mostrarAlunos(); });
  botaoSeguinte.addEventListener('click', () => { paginaAtual++; mostrarAlunos(); });
  mostrarAlunos();
}

inicializarAlunos();
