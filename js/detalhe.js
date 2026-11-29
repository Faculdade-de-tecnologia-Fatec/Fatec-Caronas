const params = new URLSearchParams(window.location.search);
const idOferta = params.get('id');

const tituloPagina = document.querySelector('.pagina-titulo');

const conteudoDetalhes = document.querySelector('.detalhe-layout');
const detalheSentido = document.getElementById('detalhe-sentido');
const detalheData = document.getElementById('detalhe-data');
const detalheHorario = document.getElementById('detalhe-horario');
const detalheOrigem = document.getElementById('detalhe-origem');
const detalheOrigemDescricao = document.getElementById('detalhe-origem-descricao');
const detalheDestino = document.getElementById('detalhe-destino');
const detalheDestinoDescricao = document.getElementById('detalhe-destino-descricao');
const detalhePontoEncontro = document.getElementById('detalhe-ponto-encontro');
const detalheDias = document.getElementById('detalhe-dias');
const detalhePrevisao = document.getElementById('detalhe-previsao');
const ofertaNaoEncontrada = document.getElementById('oferta-nao-encontrada');

const motoristaAvatar = document.getElementById('motorista-avatar');
const motoristaNome = document.getElementById('motorista-nome');
const motoristaCurso = document.getElementById('motorista-curso');
const contatoMotorista = document.getElementById('contato-motorista');
const contatoMotoristaValor = document.getElementById('contato-motorista-valor');

const tituloVagas = document.getElementById('titulo-vagas');
const descricaoVagas = document.getElementById('descricao-vagas');
const tipoSolicitacao = document.getElementById('tipo-solicitacao');
const campoDataCarona = document.getElementById('campo-data-carona');
const dataCarona = document.getElementById('data-carona');
const statusSolicitacao = document.getElementById('status-solicitacao');
const erroSolicitacao = document.getElementById('erro-solicitacao');
const subtituloPagina = tituloPagina.querySelector('p');

const botaoSolicitarVaga = document.getElementById('solicitar-vaga');
const botaoIndisponivel = document.getElementById('botao-indisponivel');
const botaoVerSolicitacoes = document.getElementById('ver-solicitacoes');
const botaoBuscarOutraCarona = document.getElementById('buscar-outra-carona');

const avisoEnviada = document.getElementById('aviso-enviada');
const avisoLotada = document.getElementById('aviso-lotada');
const avisoCancelada = document.getElementById('aviso-cancelada');

const ICONE_PENDENTE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
const ICONE_ACEITA = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/></svg>';

function plural(quantidade, singular, varios) {
  return `${quantidade} ${quantidade === 1 ? singular : varios}`;
}

function primeiroNomeDoMotorista(oferta) {
  const motorista = buscarAluno(oferta.raMotorista);
  return motorista ? motorista.nome.split(' ')[0] : 'quem dirige';
}

function descreverSolicitacao(solicitacao) {
  return solicitacao.tipo === 'Fixa'
    ? `${solicitacao.status} · Fixa`
    : `${solicitacao.status} · Avulsa · ${formatarDataCurta(solicitacao.data)}`;
}

function mostrarSolicitacoesAtivas(ativas) {
  statusSolicitacao.hidden = ativas.length === 0;
  statusSolicitacao.innerHTML = ativas
    .map(solicitacao => {
      const aceita = solicitacao.status === 'Aceita';
      return `<li class="chip ${aceita ? 'chip--verde' : 'chip--amarelo'}">${aceita ? ICONE_ACEITA : ICONE_PENDENTE}${escaparHTML(descreverSolicitacao(solicitacao))}</li>`;
    })
    .join('');
  botaoVerSolicitacoes.hidden = ativas.length === 0;
}

function explicarSolicitacoesAtivas(oferta, ativas) {
  if (ativas.length > 1) {
    return `Você tem ${ativas.length} solicitações nesta carona. Acompanhe cada uma em Minhas solicitações.`;
  }

  const [solicitacao] = ativas;
  const confirmacao = solicitacao.status === 'Aceita'
    ? 'Sua vaga está confirmada.'
    : `A vaga será confirmada quando ${primeiroNomeDoMotorista(oferta)} aceitar.`;

  return `Sua solicitação ${solicitacao.tipo.toLowerCase()} está ${solicitacao.status.toLowerCase()}. ${confirmacao}`;
}

function mostrarErroDaSolicitacao(mensagem) {
  erroSolicitacao.textContent = mensagem;
  erroSolicitacao.hidden = !mensagem;
}

function tipoEscolhido() {
  return document.querySelector('input[name="tipo"]:checked')?.value || 'Avulsa';
}

function mostrarDadosDaCarona(oferta) {
  const { origem, destino } = obterTrajeto(oferta);
  const motorista = buscarAluno(oferta.raMotorista);

  detalheSentido.textContent = obterSentido(oferta) || oferta.sentido;
  detalheData.textContent = oferta.status;
  detalheHorario.textContent = obterHorario(oferta);
  detalheOrigem.textContent = origem;
  detalheOrigemDescricao.textContent = origem === 'FATEC' ? 'Entrada principal do campus' : 'Encontro em local público';
  detalheDestino.textContent = destino;
  detalheDestinoDescricao.textContent = destino === 'FATEC' ? 'Entrada principal do campus' : 'Encontro em local público';
  detalhePontoEncontro.textContent = `${oferta.pontoEncontro} · região ${oferta.regiao}`;
  detalheDias.textContent = `${oferta.dias} · ${descreverHorarios(oferta)}`;
  detalhePrevisao.textContent = oferta.combustivel ? `Combustível · ${oferta.combustivel}` : '';

  if (motorista) {
    motoristaAvatar.textContent = obterIniciais(motorista.nome);
    motoristaNome.textContent = motorista.nome;
    motoristaCurso.textContent = `${nomeCursoDoAluno(motorista)} · ${motorista.semestre}`;
  } else {
    motoristaNome.closest('.detalhe-motorista').hidden = true;
  }
}

function analisarReserva(oferta, aluno) {
  const ativas = aluno ? solicitacoesAtivasDoPassageiro(oferta.id, aluno.ra) : [];
  const temFixaAtiva = ativas.some(solicitacao => solicitacao.tipo === 'Fixa');
  const datasDoAluno = ativas.map(solicitacao => solicitacao.data);
  const proximasDatas = proximasDatasDaOferta(oferta, 8);
  const datasComVaga = proximasDatas.filter(data => calcularVagasLivres(oferta.id, data) > 0);
  const fixaComVaga = oferta.sentido === 'Ida e volta' && calcularVagasLivres(oferta.id) > 0;

  return {
    ativas,
    datasLivres: temFixaAtiva ? [] : datasComVaga.filter(data => !datasDoAluno.includes(data)),
    permiteFixa: fixaComVaga && ativas.length === 0,
    lotada: datasComVaga.length === 0 && !fixaComVaga
  };
}

function estadoDaCarona(oferta, aluno, reserva) {
  if (oferta.status === 'Cancelada') return 'cancelada';
  if (oferta.status !== 'Ativa') return 'indisponivel';
  if (!aluno) return 'semAluno';
  if (String(aluno.ra) === String(oferta.raMotorista)) return 'propria';

  const semOpcao = reserva.datasLivres.length === 0 && !reserva.permiteFixa;

  if (semOpcao) return reserva.ativas.length ? 'jaSolicitada' : 'semVagas';

  return 'normal';
}

function mostrarContatoDoMotorista(oferta, ativas) {
  const motorista = buscarAluno(oferta.raMotorista);
  const aceita = ativas.some(solicitacao => solicitacao.status === 'Aceita');

  contatoMotorista.hidden = !(motorista && aceita);
  contatoMotoristaValor.textContent = motorista && aceita ? motorista.contato : '';
}

function atualizarVagas(oferta, reserva) {
  const fixa = tipoEscolhido() === 'Fixa';
  const data = dataCarona.value;
  const livres = fixa ? calcularVagasLivres(oferta.id) : calcularVagasLivres(oferta.id, data);
  const ocupadas = Math.max(0, Number(oferta.vagas) - livres);
  const explicacao = reserva.permiteFixa
    ? 'Avulsa vale para uma data que você escolhe. Fixa vale para a ida e a volta, toda semana, nos dias da carona.'
    : 'Avulsa vale para uma data que você escolhe.';

  campoDataCarona.hidden = fixa;
  tituloVagas.textContent = plural(livres, 'vaga restante', 'vagas restantes');
  descricaoVagas.textContent = `${plural(ocupadas, 'vaga ocupada', 'vagas ocupadas')} de ${oferta.vagas}${fixa ? ' na data mais cheia' : ' nesta data'}. ${explicacao}`;
}

function carregarDetalhesOferta() {
  const oferta = buscarOferta(idOferta);

  if (!oferta) {
    conteudoDetalhes.hidden = true;
    ofertaNaoEncontrada.hidden = false;
    tituloPagina.innerHTML = '<h1>Oferta não encontrada</h1>';
    return;
  }

  conteudoDetalhes.hidden = false;
  ofertaNaoEncontrada.hidden = true;
  mostrarDadosDaCarona(oferta);

  const aluno = obterAlunoAtual();
  const reserva = analisarReserva(oferta, aluno);
  const estado = estadoDaCarona(oferta, aluno, reserva);
  const bloqueio = estado === 'normal' ? '' : estado;

  const textos = {
    cancelada: ['Carona indisponível', 'Esta oferta não recebe novas solicitações.', 'Carona cancelada'],
    indisponivel: ['Carona indisponível', 'Esta oferta não recebe novas solicitações.', 'Carona indisponível'],
    propria: ['Esta carona é sua', 'Você não pode solicitar uma vaga na própria carona.', 'Esta carona é sua'],
    semAluno: ['Aluno não selecionado', 'Entre com o seu RA antes de solicitar esta vaga.', 'Aluno não selecionado'],
    jaSolicitada: [
      plural(calcularVagasLivres(oferta.id), 'vaga restante', 'vagas restantes'),
      reserva.ativas.length ? explicarSolicitacoesAtivas(oferta, reserva.ativas) : '',
      'Vaga já solicitada'
    ],
    semVagas: ['0 vagas restantes', 'A capacidade desta carona foi atingida.', 'Sem vagas']
  };

  const opcaoAvulsa = tipoSolicitacao.querySelector('input[value="Avulsa"]');
  const opcaoFixa = tipoSolicitacao.querySelector('input[value="Fixa"]');

  opcaoAvulsa.closest('label').hidden = reserva.datasLivres.length === 0;
  opcaoFixa.closest('label').hidden = !reserva.permiteFixa;

  if (opcaoFixa.checked && !reserva.permiteFixa) opcaoAvulsa.checked = true;
  if (opcaoAvulsa.checked && reserva.datasLivres.length === 0 && reserva.permiteFixa) opcaoFixa.checked = true;

  dataCarona.innerHTML = reserva.datasLivres
    .map(data => `<option value="${data}">${formatarDataComDia(data)}</option>`)
    .join('');

  tipoSolicitacao.hidden = Boolean(bloqueio);
  campoDataCarona.hidden = Boolean(bloqueio);
  botaoSolicitarVaga.hidden = Boolean(bloqueio);
  botaoIndisponivel.hidden = !bloqueio;

  if (bloqueio) {
    const [titulo, descricao, botao] = textos[bloqueio];

    tituloVagas.textContent = titulo;
    descricaoVagas.textContent = descricao;
    botaoIndisponivel.textContent = botao;
  } else {
    atualizarVagas(oferta, reserva);
  }

  mostrarSolicitacoesAtivas(estado === 'propria' ? [] : reserva.ativas);
  mostrarContatoDoMotorista(oferta, reserva.ativas);
  mostrarErroDaSolicitacao('');

  const lotada = oferta.status === 'Ativa' && reserva.lotada;

  avisoCancelada.hidden = estado !== 'cancelada';
  avisoLotada.hidden = !lotada;
  botaoBuscarOutraCarona.hidden = !(estado === 'cancelada' || lotada);
}

function criarSolicitacao() {
  const aluno = obterAlunoAtual();

  if (!aluno) {
    throw new Error('Entre com o seu RA antes de solicitar uma vaga.');
  }

  const tipo = tipoEscolhido();

  adicionarSolicitacao({
    idOferta: Number(idOferta),
    raPassageiro: aluno.ra,
    tipo,
    data: tipo === 'Avulsa' ? dataCarona.value : ''
  });
}

botaoSolicitarVaga.addEventListener('click', () => {
  try {
    criarSolicitacao();
    carregarDetalhesOferta();

    const oferta = buscarOferta(idOferta);

    avisoEnviada.hidden = false;
    subtituloPagina.textContent = `Solicitação registrada. Aguarde a decisão de ${primeiroNomeDoMotorista(oferta)}.`;
  } catch (erro) {
    avisoEnviada.hidden = true;
    mostrarErroDaSolicitacao(erro.message);
  }
});

[tipoSolicitacao, dataCarona].forEach(campo => {
  campo.addEventListener('change', () => {
    const oferta = buscarOferta(idOferta);

    mostrarErroDaSolicitacao('');
    if (oferta) atualizarVagas(oferta, analisarReserva(oferta, obterAlunoAtual()));
  });
});

carregarDetalhesOferta();
