const ROTEIRO = [
  { texto: 'Buscar uma carona do Centro na tela inicial.', ra: '2026004', destino: 'pages/index.html' },
  { texto: 'Abrir a carona da Ana e pedir uma vaga avulsa para uma data.', ra: '2026004', destino: 'pages/detalhe.html?id=1' },
  { texto: 'Aceitar o pedido em Solicitações recebidas.', ra: '2026001', destino: 'pages/solicitacoes-recebidas.html?id=1' },
  { texto: 'Ver o contato da motorista em Minhas solicitações, liberado depois do aceite.', ra: '2026004', destino: 'pages/solicitacoes.html' },
  { texto: 'Publicar uma carona e tentar informar um endereço completo no ponto de encontro.', ra: '2026004', destino: 'pages/publicar-oferta.html' },
  { texto: 'Tentar excluir a conta tendo uma carona ativa.', ra: '2026001', destino: 'pages/conta.html' }
];

const TELAS = [
  { grupo: 'Sem login', itens: [['Entrar', 'index.html'], ['Cadastrar aluno', 'pages/criar-conta.html']] },
  { grupo: 'Passageiro', itens: [['Início e busca', 'pages/index.html'], ['Resultados', 'pages/pesquisa.html'], ['Detalhe da carona', 'pages/detalhe.html?id=1'], ['Minhas solicitações', 'pages/solicitacoes.html']] },
  { grupo: 'Motorista', itens: [['Publicar carona', 'pages/publicar-oferta.html'], ['Minhas ofertas', 'pages/ofertas.html'], ['Solicitações recebidas', 'pages/solicitacoes-recebidas.html?id=1'], ['Editar carona', 'pages/editar-oferta.html?id=1']] },
  { grupo: 'Conta', itens: [['Minha conta', 'pages/conta.html'], ['Editar meus dados', 'pages/editar-conta.html']] }
];

const listaAlunos = document.getElementById('lista-alunos');
const alunosVazio = document.getElementById('alunos-vazio');
const listaRoteiro = document.getElementById('lista-roteiro');
const listaTelas = document.getElementById('lista-telas');
const botaoRestaurar = document.getElementById('restaurar-dados');
const statusRestaurar = document.getElementById('status-restaurar');

function contar(quantidade, singular, varios) {
  return `${quantidade} ${quantidade === 1 ? singular : varios}`;
}

function primeiroNome(aluno) {
  return aluno.nome.split(' ')[0];
}

function descreverPapel(aluno) {
  const ofertasAtivas = listarOfertas().filter(oferta => oferta.raMotorista === aluno.ra && oferta.status === 'Ativa');
  const idsOfertas = ofertasAtivas.map(oferta => String(oferta.id));
  const pedidosRecebidos = listarSolicitacoes().filter(solicitacao => solicitacao.status === 'Pendente' && idsOfertas.includes(String(solicitacao.idOferta)));
  const meusPedidos = listarSolicitacoesDoPassageiro(aluno.ra);
  const partes = [];

  if (ofertasAtivas.length) partes.push(`Dirige ${contar(ofertasAtivas.length, 'carona', 'caronas')}`);
  if (pedidosRecebidos.length) partes.push(`${contar(pedidosRecebidos.length, 'pedido', 'pedidos')} para responder`);

  [['Aceita', 'vaga confirmada', 'vagas confirmadas'], ['Pendente', 'pedido aguardando', 'pedidos aguardando'], ['Recusada', 'pedido recusado', 'pedidos recusados']]
    .forEach(([status, singular, varios]) => {
      const quantidade = meusPedidos.filter(solicitacao => solicitacao.status === status).length;
      if (quantidade) partes.push(contar(quantidade, singular, varios));
    });

  return partes.length ? partes.join(' · ') : 'Ainda sem caronas nem pedidos';
}

function botaoEntrar(aluno, destino, texto, classe = 'botao botao--secundario') {
  return `<button class="${classe}" type="button" data-ra="${escaparHTML(aluno.ra)}" data-destino="${escaparHTML(destino)}">${escaparHTML(texto)}</button>`;
}

function mostrarAlunos() {
  const alunos = listarAlunos();
  const atual = obterAlunoAtual();

  alunosVazio.hidden = alunos.length > 0;
  listaAlunos.innerHTML = alunos.map(aluno => {
    const logado = atual && atual.ra === aluno.ra;

    return `
      <li class="apresentacao-aluno">
        <span class="apresentacao-aluno_avatar" aria-hidden="true">${escaparHTML(obterIniciais(aluno.nome))}</span>
        <div class="apresentacao-aluno_info">
          <strong>${escaparHTML(aluno.nome)}${logado ? ' <span class="chip chip--verde">Logado agora</span>' : ''}</strong>
          <span>RA ${escaparHTML(aluno.ra)} · ${escaparHTML(aluno.semestre)}</span>
          <p>${escaparHTML(descreverPapel(aluno))}</p>
        </div>
        ${botaoEntrar(aluno, 'pages/index.html', `Entrar como ${primeiroNome(aluno)}`)}
      </li>`;
  }).join('');
}

function mostrarRoteiro() {
  listaRoteiro.innerHTML = ROTEIRO.map(passo => {
    const aluno = buscarAluno(passo.ra);
    const acao = aluno
      ? botaoEntrar(aluno, passo.destino, `Abrir como ${primeiroNome(aluno)}`, 'apresentacao-roteiro_acao')
      : '<span class="apresentacao-roteiro_aviso">Restaure os dados de exemplo</span>';

    return `<li><p>${escaparHTML(passo.texto)}</p>${acao}</li>`;
  }).join('');
}

function mostrarTelas() {
  const atual = obterAlunoAtual();
  const aviso = atual
    ? `Abrem com ${escaparHTML(atual.nome)} logado.`
    : 'Sem aluno logado, as telas internas voltam para Entrar.';

  listaTelas.innerHTML = `<p class="apresentacao-telas_aviso">${aviso}</p>` + TELAS.map(grupo => `
    <div class="apresentacao-telas_grupo">
      <h3>${escaparHTML(grupo.grupo)}</h3>
      <ul>${grupo.itens.map(([nome, caminho]) => `<li><a href="${escaparHTML(caminho)}">${escaparHTML(nome)}</a></li>`).join('')}</ul>
    </div>`).join('');
}

function mostrarTudo() {
  mostrarAlunos();
  mostrarRoteiro();
  mostrarTelas();
}

document.addEventListener('click', evento => {
  const botao = evento.target.closest('[data-ra]');

  if (!botao) return;

  try {
    botao.disabled = true;
    selecionarAlunoAtual(botao.dataset.ra);
    window.location.href = botao.dataset.destino;
  } catch (erro) {
    botao.disabled = false;
    statusRestaurar.textContent = erro.message;
  }
});

botaoRestaurar.addEventListener('click', async () => {
  const confirmado = await mostrarModal({
    titulo: 'Restaurar dados de exemplo',
    mensagem: 'Alunos, caronas e solicitações voltam para o começo e ninguém fica logado.',
    confirmarTexto: 'Restaurar',
    tipo: 'perigo'
  });

  if (!confirmado) return;

  restaurarDadosIniciais();
  sairDoSistema();
  mostrarTudo();
  statusRestaurar.textContent = 'Dados de exemplo restaurados.';
});

mostrarTudo();
