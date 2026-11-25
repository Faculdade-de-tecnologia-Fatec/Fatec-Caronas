const params = new URLSearchParams(window.location.search);
const sentido = params.get('sentido');
const regiao = params.get('regiao');
const dia = params.get('dia');
const horario = params.get('horario');
const vagas = params.get('vagas');

const formFiltros = document.getElementById('form-filtros');
const regiaoSelecionada = document.getElementById('filtro-regiao');
const diaSelecionado = document.getElementById('filtro-dia');
const horarioSelecionado = document.getElementById('filtro-horario');
const vagasSelecionadas = document.getElementById('filtro-vagas');

const listaResultados = document.getElementById('lista-resultados');
const quantidadeResultados = document.getElementById('quantidade-resultados');
const estadoSemResultados = document.getElementById('resultados-vazios');

const botaoLimparFiltros = document.getElementById('limpar-filtros');
const botaoLimparFiltrosVazio = document.getElementById('limpar-filtros-vazio');

const painelFiltrosMobile = document.getElementById('painel-filtros');
const botaoAbrirFiltros = document.getElementById('abrir-filtros');
const botaoFecharFiltros = document.getElementById('fechar-filtros');
const puxadorFiltros = document.getElementById('puxador-filtros');

botaoAbrirFiltros.addEventListener('click', () => {
  painelFiltrosMobile.classList.add('aberto');
});

botaoFecharFiltros.addEventListener('click', fecharFiltrosMobile);

function fecharFiltrosMobile() {
  painelFiltrosMobile.classList.remove('aberto', 'arrastando');
  painelFiltrosMobile.style.transform = '';
}

botaoLimparFiltros.addEventListener('click', () => {
  painelFiltrosMobile.classList.remove('aberto');
  limparFiltros();
});

botaoLimparFiltrosVazio.addEventListener('click', () => {
  limparFiltros();
});

formFiltros.addEventListener('submit', (e) => {
  e.preventDefault();
  painelFiltrosMobile.classList.remove('aberto');
  listarResultadosFiltrados();
});

function carregarRegioes() {
  const regioes = [...new Set(listarOfertas().map(oferta => oferta.regiao))];
  regiaoSelecionada.innerHTML = '<option value="">Todas as regiões</option>';

  regioes.forEach(regiao => {
    const option = document.createElement('option');
    option.value = regiao;
    option.textContent = regiao;
    regiaoSelecionada.appendChild(option);
  });
}

carregarRegioes();

function iniciarPesquisa() {
  const params = new URLSearchParams(window.location.search);

  const sentidoURL = params.get('sentido');

  if (sentidoURL) {
    const radio = document.querySelector(
      `input[name="sentido"][value="${sentidoURL}"]`
    );

    if (radio) radio.checked = true;
  }

  regiaoSelecionada.value = params.get('regiao') || '';
  diaSelecionado.value = params.get('dia') || '';
  horarioSelecionado.value = params.get('horario') || '';
  vagasSelecionadas.value = params.get('vagas') || '1';

  listarResultadosFiltrados();
}

iniciarPesquisa();

function criarCardOferta(oferta, motorista) {
  const [origem, destino] = oferta.sentido
    .split('→')
    .map(local => local.trim().toLowerCase());

  const article = document.createElement('article');
  article.className = 'cartao carona';
  article.dataset.id = oferta.id;

  article.innerHTML = `
    <div class="carona_cabecalho">
      <span class="chip">${obterSentido(oferta)}</span>
      <strong>${oferta.horarios}</strong>
    </div>
    <div class="carona_trajeto">
      <div class="carona_ponto">
        <strong>${String(origem).charAt(0).toUpperCase() + String(origem).slice(1)}</strong>
      </div>
      <div class="carona_ponto">
        ${String(destino).charAt(0).toUpperCase() + String(destino).slice(1)}
      </div>
    </div>
    <p class="carona_informacoes">
      <span aria-hidden="true" style="display: inline-flex; align-items: center;">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M5.33333 1.33301V3.99989M10.6667 1.33301V3.99989M2 6.66677H14M5.33333 9.33365H5.34M8 9.33365H8.00667M10.6667 9.33365H10.6733M5.33333 12.0005H5.34M8 12.0005H8.00667M10.6667 12.0005H10.6733M3.33333 2.66645H12.6667C13.403 2.66645 14 3.26345 14 3.99989V13.334C14 14.0704 13.403 14.6674 12.6667 14.6674H3.33333C2.59695 14.6674 2 14.0704 2 13.334V3.99989C2 3.26345 2.59695 2.66645 3.33333 2.66645Z" stroke="#6B6B6B" stroke-width="1.8" stroke-linecap="round"/>
        </svg>
      </span>
      ${oferta.dias} · ${calcularVagasLivres(oferta.id)} vagas restantes
    </p>
    <div class="carona_rodape">
      <div class="carona_motorista">
        <span class="carona_avatar">
          ${String(motorista.nome).substring(0, 2).toUpperCase()}
        </span>
        <div>
          <strong>${motorista.nome}</strong>
          <p>${nomeCursoDoAluno(motorista).replace(/[^A-ZÀ-ÖØ-Þ]/g, '')} · ${motorista.semestre}</p>
        </div>
      </div>
      <a class="botao botao--secundario carona_detalhes"
         href="detalhe.html?id=${oferta.id}">
        Ver carona
      </a>
    </div>
  `;

  return article;
}

function obterSentido(oferta) {
  const [origem, destino] = oferta.sentido
    .split('→')
    .map(local => local.trim().toLowerCase());

  if (destino?.includes('fatec')) return '↗ Ida';
  if (origem?.includes('fatec')) return '↙ Volta';

  return null;
}

function filtrarOfertas(sentido, regiao, dia, horario, vagas) {
  const aluno = obterAlunoAtual();

  return listarOfertas().filter(oferta => {
    const sentidoOferta = obterSentido(oferta)?.includes('Ida')
      ? 'Ida'
      : obterSentido(oferta)?.includes('Volta')
        ? 'Volta'
        : '';

    const sentidoMatch = !sentido || sentidoOferta === sentido;
    const regiaoMatch = !regiao || oferta.regiao === regiao;

    const diaMatch = verificarDia(oferta.dias, dia);

    const horarioMatch = !horario ||
      Math.abs(
        horarioParaMinutos(oferta.horarios) - horarioParaMinutos(horario)
      ) <= 120;

    const vagasLivres = calcularVagasLivres(oferta.id);
    const vagasMatch = vagasLivres > 0 &&
      (!vagas || vagasLivres >= Number(vagas));

    const ofertaAtiva = oferta.status === 'Ativa';

    const naoEOfertaPropria =
      !aluno || String(oferta.raMotorista) !== String(aluno.ra);

    return sentidoMatch && regiaoMatch && diaMatch &&
      horarioMatch && vagasMatch && ofertaAtiva && naoEOfertaPropria;
  }).sort((a, b) => {
    if (!horario) return 0;

    const horarioBusca = horarioParaMinutos(horario);

    const diferencaA = Math.abs(
      horarioParaMinutos(a.horarios) - horarioBusca
    );

    const diferencaB = Math.abs(
      horarioParaMinutos(b.horarios) - horarioBusca
    );

    return diferencaA - diferencaB;
  });
}

function filtrarOfertasPorMotorista(raMotorista) {
  return listarOfertas().filter(
    oferta => String(oferta.raMotorista) === String(raMotorista)
  );
}

function obterFiltrosAtivos() {
  return {
    sentido: document.querySelector('input[name="sentido"]:checked')?.value || '',
    regiao: regiaoSelecionada.value,
    dia: diaSelecionado.value,
    horario: horarioSelecionado.value,
    vagas: vagasSelecionadas.value
  };
}

function limparFiltros() {
  formFiltros.reset();

  document.querySelectorAll('input[name="sentido"]').forEach(radio => {
    radio.checked = false;
  });

  regiaoSelecionada.value = '';
  diaSelecionado.value = '';
  horarioSelecionado.value = '';
  vagasSelecionadas.value = '1';

  listarResultadosFiltrados();
}

function listarResultadosFiltrados() {
  const filtros = obterFiltrosAtivos();

  const resultados = filtrarOfertas(
    filtros.sentido,
    filtros.regiao,
    filtros.dia,
    filtros.horario,
    filtros.vagas
  );

  atualizarResumoBusca(filtros);

  listaResultados.innerHTML = '';

  if (resultados.length === 0) {
    estadoSemResultados.hidden = false;
    listaResultados.hidden = true;
    quantidadeResultados.textContent = 'Nenhuma carona encontrada';
    return;
  }

  estadoSemResultados.hidden = true;
  listaResultados.hidden = false;

  quantidadeResultados.textContent =
    `${resultados.length} ${resultados.length === 1 ? 'carona encontrada' : 'caronas encontradas'}`;

  resultados.forEach(oferta => {
    const motorista = buscarAluno(oferta.raMotorista);
    listaResultados.appendChild(criarCardOferta(oferta, motorista));
  });
}

function atualizarResumoBusca(filtros) {
  const resumoRota = document.getElementById('resumo-rota');
  const resumoDetalhes = document.getElementById('resumo-busca-detalhes');

  if (!resumoRota || !resumoDetalhes) return;

  const sentido = filtros.sentido || 'Ida';
  const regiao = filtros.regiao;

  resumoRota.textContent = sentido === 'Volta'
    ? `FATEC → ${regiao || 'Todas as regiões'}`
    : `${regiao || 'Todas as regiões'} → FATEC`;

  const detalhes = [];
  detalhes.push(filtros.dia || 'Todos os dias');

  if (filtros.horario) detalhes.push(filtros.horario);

  detalhes.push(sentido);
  resumoDetalhes.textContent = detalhes.join(' · ');
}

function horarioParaMinutos(horario) {
  const [horas, minutos] = horario.split(':').map(Number);
  return horas * 60 + minutos;
}

function verificarDia(diasOferta, diaPesquisado) {
  if (!diaPesquisado) return true;

  const normalizar = texto => texto.trim().toLowerCase();
  const dias = normalizar(diasOferta);
  const pesquisa = normalizar(diaPesquisado);

  if (dias === 'segunda a sexta') {
    return ['segunda', 'terça', 'quarta', 'quinta', 'sexta'].includes(pesquisa);
  }

  if (dias === 'todos os dias') {
    return true;
  }

  const diasSeparados = dias
    .split(/[,;]|\s+e\s+/)
    .map(normalizar)
    .filter(Boolean);

  return diasSeparados.includes(pesquisa);
}

let inicioArrasto = null;
let arrastoAtual = 0;
let arrastoFoiMovimento = false;

puxadorFiltros?.addEventListener('click', () => {
  if (arrastoFoiMovimento) {
    arrastoFoiMovimento = false;
    return;
  }
  fecharFiltrosMobile();
});

puxadorFiltros?.addEventListener('pointerdown', (evento) => {
  if (!window.matchMedia('(max-width: 768px)').matches ||
      !painelFiltrosMobile.classList.contains('aberto')) return;

  inicioArrasto = evento.clientY;
  arrastoAtual = 0;
  arrastoFoiMovimento = false;
  painelFiltrosMobile.classList.add('arrastando');
  puxadorFiltros.setPointerCapture(evento.pointerId);
});

puxadorFiltros?.addEventListener('pointermove', (evento) => {
  if (inicioArrasto === null) return;

  arrastoAtual = Math.max(0, evento.clientY - inicioArrasto);
  if (arrastoAtual > 5) arrastoFoiMovimento = true;
  painelFiltrosMobile.style.transform = `translateY(${arrastoAtual}px)`;
});

puxadorFiltros?.addEventListener('pointerup', () => {
  if (inicioArrasto === null) return;

  const deveFechar = arrastoAtual >= 80 ||
    arrastoAtual >= painelFiltrosMobile.offsetHeight * 0.18;

  inicioArrasto = null;
  painelFiltrosMobile.classList.remove('arrastando');
  painelFiltrosMobile.style.transform = '';

  if (deveFechar) {
    fecharFiltrosMobile();
  }
});

puxadorFiltros?.addEventListener('pointercancel', () => {
  inicioArrasto = null;
  arrastoAtual = 0;
  arrastoFoiMovimento = false;
  painelFiltrosMobile.classList.remove('arrastando');
  painelFiltrosMobile.style.transform = '';
});