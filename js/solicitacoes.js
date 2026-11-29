const ICONES_STATUS = {
  Pendente: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6.3"/><path d="M8 4.8V8l2.2 1.4"/></svg>',
  Aceita: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3.5 8.4 3 3 6-6.4"/></svg>',
  Recusada: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m4.5 4.5 7 7M11.5 4.5l-7 7"/></svg>',
  Cancelada: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6.3"/><path d="m3.6 3.6 8.8 8.8"/></svg>'
};

const MENSAGENS_STATUS = {
  Recusada: 'O motorista não pôde confirmar sua vaga.',
  Cancelada: 'Esta solicitação foi cancelada.'
};

let statusFiltrado = '';
let solicitacaoEmCancelamento = null;

function descreverPedidoDoPassageiro(solicitacao) {
  if (solicitacao.tipo === 'Fixa') {
    return 'Fixa · ida e volta';
  }

  return ['Avulsa', formatarDataCurta(solicitacao.data)].filter(Boolean).join(' · ');
}

function textoDatasCanceladas(solicitacao) {
  const datas = Array.isArray(solicitacao.datasCanceladas) ? solicitacao.datasCanceladas : [];

  return datas.length ? `Datas canceladas: ${datas.map(formatarDataCurta).join(', ')}` : '';
}

function criarCartaoSolicitacao(solicitacao) {
  const oferta = buscarOferta(solicitacao.idOferta);
  const motorista = oferta ? buscarAluno(oferta.raMotorista) : null;
  const nome = motorista ? motorista.nome : 'Motorista não encontrado';
  const curso = motorista ? `${siglaDoCurso(motorista)} · ${motorista.semestre}` : '';
  const status = solicitacao.status;
  const podeCancelar = ['Pendente', 'Aceita'].includes(status);
  const trajeto = oferta ? (() => {
    const { origem, destino } = obterTrajeto(oferta);
    return `${origem} → ${destino} · ${obterHorario(oferta)}`;
  })() : 'Carona não encontrada';
  const detalhe = oferta ? `Motorista ${nome} · ${oferta.pontoEncontro}, região ${oferta.regiao}` : '';
  const datasCanceladas = textoDatasCanceladas(solicitacao);

  return `
    <article class="solicitacao_cartao">
      <p class="solicitacao_situacao">
        <span class="solicitacao_chip solicitacao_chip--${status.toLowerCase()}">${ICONES_STATUS[status] || ''} ${escaparHTML(status)}</span>
        <span>${escaparHTML(descreverPedidoDoPassageiro(solicitacao))}</span>
      </p>
      <div class="solicitacao_perfil">
        <span class="solicitacao_avatar" aria-hidden="true">${escaparHTML(obterIniciais(nome))}</span>
        <div>
          <h3>${escaparHTML(nome)}</h3>
          <p>${escaparHTML(curso)}</p>
        </div>
      </div>
      <p class="solicitacao_trajeto">${escaparHTML(trajeto)}</p>
      <p class="solicitacao_detalhe">${escaparHTML(detalhe)}</p>
      ${datasCanceladas ? `<p class="solicitacao_detalhe">${escaparHTML(datasCanceladas)}</p>` : ''}
      ${status === 'Aceita' && motorista ? `
        <p class="solicitacoes_contato"><span>Contato do motorista</span><strong>${escaparHTML(motorista.contato)}</strong></p>
      ` : ''}
      ${MENSAGENS_STATUS[status] ? `<p class="solicitacoes_nota">${MENSAGENS_STATUS[status]}</p>` : ''}
      ${podeCancelar ? `
        <div class="solicitacoes_rodape">
          <button type="button" class="solicitacoes_cancelar" data-cancelar="${escaparHTML(String(solicitacao.id))}" aria-label="Cancelar a solicitação da carona de ${escaparHTML(nome)}">Cancelar solicitação</button>
        </div>
      ` : ''}
    </article>
  `;
}

function solicitacoesDoAluno() {
  const aluno = obterAlunoAtual();

  return aluno ? listarSolicitacoesDoPassageiro(aluno.ra).slice().sort((a, b) => Number(b.id) - Number(a.id)) : [];
}

function mostrarSolicitacoes() {
  const todas = solicitacoesDoAluno();
  const visiveis = statusFiltrado ? todas.filter(solicitacao => solicitacao.status === statusFiltrado) : todas;

  document.querySelectorAll('[data-total]').forEach(contador => {
    const status = contador.dataset.total;
    const quantidade = status ? todas.filter(solicitacao => solicitacao.status === status).length : todas.length;

    contador.textContent = `(${quantidade})`;
  });

  document.getElementById('lista-solicitacoes').innerHTML = visiveis.length
    ? visiveis.map(criarCartaoSolicitacao).join('')
    : `<p class="solicitacao_vazio">${todas.length ? 'Nenhuma solicitação com este status.' : 'Você ainda não pediu nenhuma carona. Busque uma carona na página inicial.'}</p>`;
}

function abrirCancelamento(id) {
  const solicitacao = solicitacoesDoAluno().find(item => String(item.id) === String(id));

  if (!solicitacao) return;

  const oferta = buscarOferta(solicitacao.idOferta);
  const fixa = solicitacao.tipo === 'Fixa';
  const dialogo = document.getElementById('dialogo-cancelar');
  const seletorData = document.getElementById('cancelar-data');

  solicitacaoEmCancelamento = solicitacao;

  document.getElementById('cancelar-texto').textContent = fixa
    ? 'Esta solicitação é fixa. Escolha se cancela só uma data ou a fixa inteira. Se ela já estava aceita, a vaga volta para a oferta.'
    : 'Se ela já estava aceita, a vaga volta para a oferta. Esta ação não pode ser desfeita.';
  document.getElementById('cancelar-resumo').textContent = oferta
    ? `${descreverPedidoDoPassageiro(solicitacao)} · ${descreverOferta(oferta)} · ${oferta.dias}`
    : descreverPedidoDoPassageiro(solicitacao);
  document.getElementById('cancelar-erro').textContent = '';
  document.getElementById('cancelar-escopo').hidden = !fixa;
  document.querySelector('input[name="escopo"][value="data"]').checked = true;

  const datas = fixa && oferta ? proximasDatasDaOferta(oferta, 8, solicitacao.datasCanceladas || []) : [];

  seletorData.innerHTML = datas.map(data => `<option value="${data}">${formatarDataComDia(data)}</option>`).join('');
  atualizarEscopo();
  dialogo.showModal();
}

function atualizarEscopo() {
  const fixa = solicitacaoEmCancelamento && solicitacaoEmCancelamento.tipo === 'Fixa';
  const soUmaData = document.querySelector('input[name="escopo"]:checked').value === 'data';

  document.getElementById('cancelar-campo-data').hidden = !(fixa && soUmaData);
}

function confirmarCancelamento(evento) {
  evento.preventDefault();

  const aluno = obterAlunoAtual();
  const solicitacao = solicitacaoEmCancelamento;
  const soUmaData = solicitacao.tipo === 'Fixa' && document.querySelector('input[name="escopo"]:checked').value === 'data';

  try {
    if (soUmaData) {
      const data = document.getElementById('cancelar-data').value;

      cancelarDataDaSolicitacao(solicitacao.id, aluno.ra, data);
      document.getElementById('solicitacoes-anuncio').textContent = `A data ${formatarDataComDia(data)} foi cancelada.`;
    } else {
      cancelarSolicitacao(solicitacao.id, aluno.ra);
      document.getElementById('solicitacoes-anuncio').textContent = 'Solicitação cancelada.';
    }
  } catch (erro) {
    document.getElementById('cancelar-erro').textContent = erro.message;
    return;
  }

  document.getElementById('dialogo-cancelar').close();
  mostrarSolicitacoes();
}

function inicializarSolicitacoes() {
  const filtros = document.getElementById('filtros-status');
  const dialogo = document.getElementById('dialogo-cancelar');

  filtros.addEventListener('click', evento => {
    const botao = evento.target.closest('[data-status]');

    if (!botao) return;

    statusFiltrado = botao.dataset.status;
    filtros.querySelectorAll('[data-status]').forEach(item => {
      item.setAttribute('aria-pressed', String(item === botao));
    });
    mostrarSolicitacoes();
  });

  document.getElementById('lista-solicitacoes').addEventListener('click', evento => {
    const botao = evento.target.closest('[data-cancelar]');

    if (botao) abrirCancelamento(botao.dataset.cancelar);
  });

  document.getElementById('formulario-cancelar').addEventListener('submit', confirmarCancelamento);
  document.getElementById('cancelar-escopo').addEventListener('change', atualizarEscopo);
  dialogo.querySelectorAll('[data-fechar]').forEach(botao => {
    botao.addEventListener('click', () => dialogo.close());
  });

  mostrarSolicitacoes();
}

inicializarSolicitacoes();
