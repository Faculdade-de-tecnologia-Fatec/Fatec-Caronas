const parametros = new URLSearchParams(window.location.search);
const idOfertaRecebidas = parametros.get('id');

const ICONE_RELOGIO = '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="8" cy="8" r="6.3"/><path d="M8 4.8V8l2.2 1.4"/></svg>';

function plural(quantidade, singular, varios) {
  return `${quantidade} ${quantidade === 1 ? singular : varios}`;
}

function mostrarIndisponivel(titulo, texto) {
  document.getElementById('recebidas-conteudo').hidden = true;
  document.getElementById('recebidas-indisponivel').hidden = false;
  document.getElementById('indisponivel-titulo').textContent = titulo;
  document.getElementById('indisponivel-texto').textContent = texto;
}

function descreverPedido(solicitacao) {
  if (solicitacao.tipo === 'Fixa') {
    return 'Fixa · ida e volta';
  }

  return ['Avulsa', formatarDataCurta(solicitacao.data)].filter(Boolean).join(' · ');
}

function linhaDoTrajeto(oferta) {
  const { origem, destino } = obterTrajeto(oferta);

  return `${origem} → ${destino} · ${obterHorario(oferta)}`;
}

function mostrarResumo(oferta) {
  const livres = calcularVagasLivres(oferta.id);
  const ocupadas = Math.max(0, Number(oferta.vagas) - livres);
  const detalhes = [oferta.dias, oferta.pontoEncontro, plural(livres, 'vaga restante', 'vagas restantes')];

  if (oferta.status !== 'Ativa') {
    detalhes.push(`carona ${oferta.status.toLowerCase()}`);
  }

  document.getElementById('resumo-sentido').textContent = obterSentido(oferta);
  document.getElementById('resumo-ocupacao').textContent = `${ocupadas} de ${oferta.vagas} vagas ocupadas`;
  document.getElementById('resumo-trajeto').textContent = linhaDoTrajeto(oferta);
  document.getElementById('resumo-detalhe').textContent = detalhes.join(' · ');
}

function criarCartaoPendente(solicitacao, oferta, podeResponder) {
  const passageiro = buscarAluno(solicitacao.raPassageiro);
  const nome = passageiro ? passageiro.nome : `RA ${solicitacao.raPassageiro}`;
  const curso = passageiro ? `${siglaDoCurso(passageiro)} · ${passageiro.semestre}` : 'Aluno não encontrado';
  const id = escaparHTML(String(solicitacao.id));

  return `
    <article class="solicitacao_cartao">
      <p class="solicitacao_situacao">
        <span class="solicitacao_chip">${ICONE_RELOGIO} Pendente</span>
        <span>${escaparHTML(descreverPedido(solicitacao))}</span>
      </p>
      <div class="solicitacao_perfil">
        <span class="solicitacao_avatar" aria-hidden="true">${escaparHTML(obterIniciais(nome))}</span>
        <div>
          <h3>${escaparHTML(nome)}</h3>
          <p>${escaparHTML(curso)}</p>
        </div>
      </div>
      <p class="solicitacao_trajeto">${escaparHTML(linhaDoTrajeto(oferta))}</p>
      <p class="solicitacao_detalhe">Solicitou 1 vaga · encontro em ${escaparHTML(oferta.pontoEncontro)}</p>
      ${podeResponder ? `
        <div class="solicitacao_acoes">
          <button type="button" class="botao" data-aceitar="${id}" aria-label="Aceitar a solicitação de ${escaparHTML(nome)}">Aceitar</button>
          <button type="button" class="botao botao--secundario" data-recusar="${id}" aria-label="Recusar a solicitação de ${escaparHTML(nome)}">Recusar</button>
        </div>
      ` : ''}
    </article>
  `;
}

function criarItemConfirmado(solicitacao) {
  const passageiro = buscarAluno(solicitacao.raPassageiro);
  const nome = passageiro ? passageiro.nome : `RA ${solicitacao.raPassageiro}`;
  const contato = passageiro ? passageiro.contato : 'Contato indisponível';

  return `
    <li>
      <span class="solicitacao_avatar solicitacao_avatar--pequeno" aria-hidden="true">${escaparHTML(obterIniciais(nome))}</span>
      <div>
        <p class="recebidas_confirmado-nome">${escaparHTML(nome)}</p>
        <p class="recebidas_confirmado-detalhe">${escaparHTML(descreverPedido(solicitacao))}</p>
      </div>
      <p class="recebidas_contato"><span>Contato</span>${escaparHTML(contato)}</p>
    </li>
  `;
}

function mostrarSolicitacoes(oferta) {
  const solicitacoes = listarSolicitacoesDaOferta(oferta.id);
  const pendentes = solicitacoes.filter(solicitacao => solicitacao.status === 'Pendente');
  const aceitas = solicitacoes.filter(solicitacao => solicitacao.status === 'Aceita');
  const recusadas = solicitacoes.filter(solicitacao => solicitacao.status === 'Recusada');
  const podeResponder = oferta.status === 'Ativa';

  const contagem = [plural(pendentes.length, 'pendente', 'pendentes'), plural(aceitas.length, 'aceita', 'aceitas')];

  if (recusadas.length) {
    contagem.push(plural(recusadas.length, 'recusada', 'recusadas'));
  }

  document.getElementById('contagem-solicitacoes').textContent = contagem.join(' · ');

  document.getElementById('lista-pendentes').innerHTML = pendentes.length
    ? pendentes.map(solicitacao => criarCartaoPendente(solicitacao, oferta, podeResponder)).join('')
    : '<p class="solicitacao_vazio">Nenhuma solicitação esperando resposta nesta carona.</p>';

  document.getElementById('confirmados-titulo').textContent = aceitas.length
    ? `${plural(aceitas.length, 'passageiro', 'passageiros')} com vaga confirmada.`
    : 'Nenhum passageiro confirmado ainda.';

  document.getElementById('lista-confirmados').innerHTML = aceitas.map(criarItemConfirmado).join('');
}

function mostrarErroDaResposta(titulo, mensagem) {
  const caixa = document.getElementById('recebidas-erro');

  document.getElementById('recebidas-erro-titulo').textContent = titulo;
  document.getElementById('recebidas-erro-texto').textContent = mensagem;
  caixa.hidden = false;
  caixa.scrollIntoView({ behavior: 'smooth', block: 'center' });
}

function atualizarTela() {
  const oferta = buscarOferta(idOfertaRecebidas);

  mostrarResumo(oferta);
  mostrarSolicitacoes(oferta);
}

function responder(id, acao) {
  const aluno = obterAlunoAtual();
  const anuncio = document.getElementById('recebidas-anuncio');

  document.getElementById('recebidas-erro').hidden = true;

  try {
    const solicitacao = acao === 'aceitar'
      ? aceitarSolicitacao(id, aluno.ra)
      : recusarSolicitacao(id, aluno.ra);
    const passageiro = buscarAluno(solicitacao.raPassageiro);

    anuncio.textContent = `Solicitação de ${passageiro ? passageiro.nome : 'aluno'} ${acao === 'aceitar' ? 'aceita' : 'recusada'}.`;
  } catch (erro) {
    mostrarErroDaResposta(acao === 'aceitar' ? 'Não foi possível aceitar' : 'Não foi possível recusar', erro.message);
    atualizarTela();
    return;
  }

  atualizarTela();
  document.getElementById('titulo-lista').focus();
}

function inicializarSolicitacoesRecebidas() {
  const oferta = buscarOferta(idOfertaRecebidas);
  const aluno = obterAlunoAtual();

  if (!oferta) {
    mostrarIndisponivel('Carona não encontrada', 'Esta carona pode ter sido removida ou o link está incorreto.');
    return;
  }

  if (!aluno || String(aluno.ra) !== String(oferta.raMotorista)) {
    mostrarIndisponivel('Acesso não permitido', 'Só o motorista desta carona pode ver as solicitações dela.');
    return;
  }

  document.getElementById('recebidas-conteudo').hidden = false;
  atualizarTela();

  document.getElementById('lista-pendentes').addEventListener('click', evento => {
    const aceitar = evento.target.closest('[data-aceitar]');
    const recusar = evento.target.closest('[data-recusar]');

    if (aceitar) responder(aceitar.dataset.aceitar, 'aceitar');
    if (recusar) responder(recusar.dataset.recusar, 'recusar');
  });
}

inicializarSolicitacoesRecebidas();
