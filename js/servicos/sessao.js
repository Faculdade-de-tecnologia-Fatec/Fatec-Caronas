const CHAVE_ALUNO_ATUAL = 'fatec_caronas_aluno_atual';

function selecionarAlunoAtual(ra) {
  if (!buscarAluno(ra)) {
    throw new Error('Aluno não encontrado.');
  }

  localStorage.setItem(CHAVE_ALUNO_ATUAL, String(ra));
}

function obterAlunoAtual() {
  const ra = localStorage.getItem(CHAVE_ALUNO_ATUAL);

  if (!ra) {
    return null;
  }

  return buscarAluno(ra) || null;
}

function sairDoSistema() {
  localStorage.removeItem(CHAVE_ALUNO_ATUAL);
}

function atualizarRaDaSessao(raAntigo, raNovo) {
  if (localStorage.getItem(CHAVE_ALUNO_ATUAL) === String(raAntigo)) {
    localStorage.setItem(CHAVE_ALUNO_ATUAL, String(raNovo));
  }
}

function encerrarSessaoDoAluno(ra) {
  if (localStorage.getItem(CHAVE_ALUNO_ATUAL) === String(ra)) {
    sairDoSistema();
  }
}
