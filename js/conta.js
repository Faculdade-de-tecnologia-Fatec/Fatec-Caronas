const AVISO_BLOQUEIO = 'A conta não pode ser excluída enquanto você tiver oferta ativa ou solicitação pendente ou aceita.';

function mostrarDadosDaConta(aluno) {
  const curso = nomeCursoDoAluno(aluno);

  document.getElementById('conta-iniciais').textContent = obterIniciais(aluno.nome);
  document.getElementById('conta-nome').textContent = aluno.nome;
  document.getElementById('conta-curso-resumo').textContent = `${curso} · ${aluno.semestre}`;
  document.getElementById('conta-ra').textContent = aluno.ra;
  document.getElementById('conta-contato').textContent = aluno.contato;
  document.getElementById('conta-curso').textContent = curso;
  document.getElementById('conta-semestre').textContent = aluno.semestre;
}

function mostrarResumoDeCaronas(aluno) {
  const ofertasAtivas = listarOfertas().filter(oferta =>
    String(oferta.raMotorista) === String(aluno.ra) && oferta.status === 'Ativa'
  ).length;

  const solicitacoes = listarSolicitacoes().filter(solicitacao =>
    String(solicitacao.raPassageiro) === String(aluno.ra)
  );

  const pendentes = solicitacoes.filter(solicitacao => solicitacao.status === 'Pendente').length;
  const aceitas = solicitacoes.filter(solicitacao => solicitacao.status === 'Aceita').length;
  const bloqueada = alunoTemVinculoAtivo(aluno.ra);

  document.getElementById('total-ofertas-ativas').textContent = ofertasAtivas;
  document.getElementById('total-pendentes').textContent = pendentes;
  document.getElementById('total-aceitas').textContent = aceitas;
  document.getElementById('conta-aviso').classList.toggle('conta_aviso--bloqueio', bloqueada);
  document.getElementById('conta-aviso-texto').textContent = bloqueada
    ? AVISO_BLOQUEIO
    : 'Você não tem caronas em andamento. Se quiser, pode excluir a sua conta.';
}

async function excluirConta(aluno) {
  if (alunoTemVinculoAtivo(aluno.ra)) {
    await mostrarModal({
      titulo: 'Não é possível excluir',
      mensagem: AVISO_BLOQUEIO,
      confirmarTexto: 'Entendi',
      mostrarCancelar: false
    });
    return;
  }

  const confirmar = await mostrarModal({
    titulo: 'Excluir sua conta?',
    mensagem: 'Seu cadastro e o seu acesso ao FATEC Caronas serão removidos. Esta ação não pode ser desfeita.',
    resumo: `${aluno.nome} · ${nomeCursoDoAluno(aluno)} · ${aluno.semestre} · ${aluno.ra}`,
    confirmarTexto: 'Sim, excluir minha conta',
    cancelarTexto: 'Voltar',
    tipo: 'perigo'
  });

  if (!confirmar) return;

  removerAluno(aluno.ra);
  window.location.replace('../index.html');
}

function inicializarConta() {
  const aluno = obterAlunoAtual();

  if (!aluno) {
    return;
  }

  mostrarDadosDaConta(aluno);
  mostrarResumoDeCaronas(aluno);

  document.getElementById('botao-excluir').addEventListener('click', () => {
    excluirConta(aluno);
  });

  document.getElementById('botao-sair').addEventListener('click', () => {
    sairDoSistema();
    window.location.replace('../index.html');
  });
}

inicializarConta();
