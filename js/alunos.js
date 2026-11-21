const ALUNOS_POR_PAGINA = 10;

let paginaAtual = 1;
let termoBusca = '';
let raParaExcluir = null;

const campoBusca = document.getElementById('campo-busca');
const listaAlunos = document.getElementById('lista-alunos');
const totalAlunos = document.getElementById('total-alunos');
const infoExibicao = document.getElementById('info-exibicao');
const infoPagina = document.getElementById('info-pagina');
const botaoAnterior = document.getElementById('pagina-anterior');
const botaoSeguinte = document.getElementById('pagina-seguinte');
const modal = document.getElementById('modal-excluir');
const modalResumo = document.getElementById('modal-resumo');

function escapar(valor) {
  const elemento = document.createElement('span');
  elemento.textContent = valor ?? '';
  return elemento.innerHTML;
}

function normalizar(texto) {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}

function iniciais(nome) {
  const partes = String(nome).trim().split(/\s+/);
  const primeira = partes[0] ? partes[0][0] : '';
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (primeira + ultima).toUpperCase();
}

function filtrarAlunos(ra) {
  const termo = normalizar(termoBusca);

  if (!termo) {
    return listarAlunos();
  }

  return listarAlunos().filter(aluno =>
    normalizar(aluno.nome).includes(termo) || normalizar(aluno.ra).includes(termo)
  );
}

function criarLinha(aluno) {
  return `
    <article class="tabela_linha">
      <div class="aluno">
        <span class="aluno_iniciais">${escapar(iniciais(aluno.nome))}</span>
        <div>
          <p class="aluno_nome">${escapar(aluno.nome)}</p>
          <p class="aluno_detalhe">Perfil acadêmico</p>
        </div>
      </div>
      <span class="tabela_celula" data-rotulo="RA acadêmico">${escapar(aluno.ra)}</span>
      <span class="tabela_celula" data-rotulo="Curso">${escapar(aluno.curso)} · ${escapar(aluno.semestre)}</span>
      <span class="tabela_celula tabela_celula--contato">${escapar(aluno.contato)}</span>
      <div class="tabela_acoes">
        <a class="acao" href="cadastro-aluno.html?ra=${encodeURIComponent(aluno.ra)}">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M11 2.5L13.5 5L5.5 13H3V10.5L11 2.5Z"/>
          </svg>
          Editar
        </a>
        <button class="acao" type="button" data-excluir="${escapar(aluno.ra)}">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 4.5H13M6.5 4.5V3H9.5V4.5M4.5 4.5L5 13H11L11.5 4.5M7 7V11M9 7V11"/>
          </svg>
          Excluir
        </button>
      </div>
    </article>
  `;
}

function mostrarAlunos() {
  const alunos = filtrarAlunos();
  const totalPaginas = Math.max(1, Math.ceil(alunos.length / ALUNOS_POR_PAGINA));

  if (paginaAtual > totalPaginas) {
    paginaAtual = totalPaginas;
  }

  const inicio = (paginaAtual - 1) * ALUNOS_POR_PAGINA;
  const alunosDaPagina = alunos.slice(inicio, inicio + ALUNOS_POR_PAGINA);

  if (termoBusca) {
    totalAlunos.textContent = alunos.length === 1 ? '1 aluno encontrado' : `${alunos.length} alunos encontrados`;
  } else {
    totalAlunos.textContent = alunos.length === 1 ? '1 aluno cadastrado' : `${alunos.length} alunos cadastrados`;
  }

  if (alunosDaPagina.length) {
    listaAlunos.innerHTML = alunosDaPagina.map(criarLinha).join('');
  } else {
    listaAlunos.innerHTML = `
      <p class="tabela_vazio">
        ${termoBusca ? 'Nenhum aluno encontrado para essa busca.' : 'Nenhum aluno cadastrado ainda.'}
      </p>
    `;
  }

  infoExibicao.textContent = `Exibindo ${alunosDaPagina.length} de ${alunos.length} alunos`;
  infoPagina.textContent = `Página ${paginaAtual} de ${totalPaginas}`;
  botaoAnterior.disabled = paginaAtual === 1;
  botaoSeguinte.disabled = paginaAtual === totalPaginas;
}

function abrirModal(ra) {
  const aluno = buscarAluno(ra);

  if (!aluno) {
    return;
  }

  raParaExcluir = ra;
  modalResumo.textContent = `${aluno.nome} · ${aluno.curso} · ${aluno.semestre} · ${aluno.ra}`;
  modal.hidden = false;
}

function fecharModal() {
  raParaExcluir = null;
  modal.hidden = true;
}

async function confirmarExclusao() {
  if (!raParaExcluir) {
    return;
  }
  const dados = localStorage.getItem(CHAVE_DADOS);
  const dadosParse = JSON.parse(dados);
  const solicitacao_vinculada = dadosParse.solicitacoes.find(solicitacao => solicitacao.raPassageiro === raParaExcluir);
  const oferta_vinculada = dadosParse.ofertas.find(oferta => oferta.raMotorista === raParaExcluir);
  const aluno = dadosParse.alunos.find(usuarios => usuarios.ra === raParaExcluir);

  oferta_vinculada ? console.log("Não é possível excluir este aluno, pois ele possui uma oferta de carona vinculada.") :
   solicitacao_vinculada && (solicitacao_vinculada.status === "Pendente" || solicitacao_vinculada.status === "Aceita") ?
   console.log("Não é possível excluir este aluno, pois ele possui uma solicitação de carona vinculada.") :
  console.log("Aluno pode ser excluído.");
  
  if (aluno.ra === raParaExcluir) {
    if(solicitacao_vinculada && !oferta_vinculada && solicitacao_vinculada.status !== "Pendente" && solicitacao_vinculada.status !== "Aceita") {
    localStorage.removeItem(CHAVE_ALUNO_ATUAL);
    removerAluno(raParaExcluir);
  }
  fecharModal();
  mostrarAlunos();
}
}

document.getElementById('form-busca').addEventListener('submit', evento => {
  evento.preventDefault();
  termoBusca = campoBusca.value;
  paginaAtual = 1;
  mostrarAlunos();
});

campoBusca.addEventListener('input', () => {
  termoBusca = campoBusca.value;
  paginaAtual = 1;
  mostrarAlunos();
});

listaAlunos.addEventListener('click', evento => {
  const botao = evento.target.closest('[data-excluir]');

  if (botao) {
    abrirModal(botao.dataset.excluir);
  }
});

botaoAnterior.addEventListener('click', () => {
  paginaAtual--;
  mostrarAlunos();
});

botaoSeguinte.addEventListener('click', () => {
  paginaAtual++;
  mostrarAlunos();
});

document.getElementById('confirmar-exclusao').addEventListener('click', confirmarExclusao);
document.getElementById('cancelar-exclusao').addEventListener('click', fecharModal);
document.getElementById('modal-fechar').addEventListener('click', fecharModal);

modal.addEventListener('click', evento => {
  if (evento.target === modal) {
    fecharModal();
  }
});

document.addEventListener('keydown', evento => {
  if (evento.key === 'Escape' && !modal.hidden) {
    fecharModal();
  }
});

mostrarAlunos();
