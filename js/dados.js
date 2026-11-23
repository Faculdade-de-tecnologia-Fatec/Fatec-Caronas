
const CHAVE_DADOS = 'fatec_caronas_dados';
const CHAVE_ALUNO_ATUAL = 'fatec_caronas_aluno_atual';

function criarDadosIniciais() {
  return {
    alunos: [
      {
        ra: '2026001',
        nome: 'Ana Silva',
        curso: 'Desenvolvimento de Software Multiplataforma',
        semestre: '1º semestre',
        contato: 'ana.silva@alunos.cps.sp.gv.br'
      },
      {
        ra: '2026002',
        nome: 'Carlos Souza',
        curso: 'Desenvolvimento de Software Multiplataforma',
        semestre: '2º semestre',
        contato: 'carlos.souza@alunos.cps.sp.gv.br'
      },
      {
        ra: '2026003',
        nome: 'Mariana Oliveira',
        curso: 'Gestão Empresarial',
        semestre: '3º semestre',
        contato: 'mariana.oliveira@alunos.cps.sp.gv.br'
      },
      {
        ra: '2026004',
        nome: 'Pedro Santos',
        curso: 'Desenvolvimento de Software Multiplataforma',
        semestre: '4º semestre',
        contato: 'pedro.santos@alunos.cps.sp.gv.br'
      },
      {
        ra: '2026005',
        nome: 'Juliana Costa',
        curso: 'Gestão Empresarial',
        semestre: '2º semestre',
        contato: 'juliana.costa@alunos.cps.sp.gv.br'
      }
    ],

    ofertas: [
      {
        id: 1,
        raMotorista: '2026001',
        sentido: 'Atibaia → Fatec - Atibaia',
        regiao: 'Centro',
        pontoEncontro: 'Praça da Matriz',
        dias: 'Segunda a sexta',
        horarios: '18:30',
        vagas: 3,
        combustivel: 'Dividido entre passageiros',
        status: 'Ativa'
      },
      {
        id: 2,
        raMotorista: '2026002',
        sentido: 'Bragança Paulista → Fatec - Atibaia',
        regiao: 'Centro',
        pontoEncontro: 'Terminal Rodoviário',
        dias: 'Segunda, quarta e sexta',
        horarios: '18:00',
        vagas: 2,
        combustivel: 'Dividido entre passageiros',
        status: 'Ativa'
      },
      {
        id: 3,
        raMotorista: '2026004',
        sentido: 'Piracaia → Fatec - Atibaia',
        regiao: 'Jardim Europa',
        pontoEncontro: 'Praça Da Matriz',
        dias: 'Terça e quinta',
        horarios: '17:45',
        vagas: 3,
        combustivel: 'Gratuito',
        status: 'Ativa'
      }
    ],

    solicitacoes: [
      {
        id: 1,
        idOferta: 1,
        raPassageiro: '2026002',
        tipo: 'Fixa',
        data: '2026-11-18',
        status: 'Pendente'
      },
      {
        id: 2,
        idOferta: 1,
        raPassageiro: '2026003',
        tipo: 'Avulsa',
        data: '2026-11-19',
        status: 'Aceita'
      },
      {
        id: 3,
        idOferta: 2,
        raPassageiro: '2026005',
        tipo: 'Fixa',
        data: '2026-11-18',
        status: 'Recusada'
      },
      {
        id: 4,
        idOferta: 3,
        raPassageiro: '2026001',
        tipo: 'Avulsa',
        data: '2026-11-17',
        status: 'Cancelada'
      }
    ]
  };
}

let dados = null;
function carregar() {
  const dadosSalvos = localStorage.getItem(CHAVE_DADOS);

  if (dadosSalvos) {
    try {
      return JSON.parse(dadosSalvos);
    } catch (erro) {
      console.error('Erro ao ler os dados salvos:', erro);
    }
  }

  const dadosIniciais = criarDadosIniciais();

  dados = dadosIniciais;
  salvar();

  return dadosIniciais;
}

function salvar() {
  localStorage.setItem(CHAVE_DADOS, JSON.stringify(dados));
}


// Inicializa os dados do sistema
dados = carregar();

function listarAlunos() {
  return dados.alunos;
}

function buscarAluno(ra) {
  return dados.alunos.find(
    aluno => aluno.ra === String(ra)
  );
}

function validarAluno(dadosAluno, raOriginal = null) {
  const erros = {};

  const campos = ['nome', 'ra', 'curso', 'semestre', 'contato'];

  campos.forEach(campo => {
    if (!String(dadosAluno[campo] ?? '').trim()) {
      erros[campo] = 'Este campo é obrigatório.';
    }
  });

  const ra = String(dadosAluno.ra ?? '').trim();

  const raDuplicado = dados.alunos.some(aluno =>
    aluno.ra === ra && aluno.ra !== String(raOriginal)
  );

  if (ra && raDuplicado) {
    erros.ra = 'Já existe um aluno cadastrado com esse RA.';
  }

  return erros;
}

function adicionarAluno(aluno) {
  const erros = validarAluno(aluno);

  if (Object.keys(erros).length > 0) {
    throw new Error('Dados inválidos para cadastro.');
  }

  const novoAluno = {
    nome: aluno.nome.trim(),
    ra: String(aluno.ra).trim(),
    curso: aluno.curso.trim(),
    semestre: aluno.semestre.trim(),
    contato: aluno.contato.trim()
  };

  dados.alunos.push(novoAluno);
  salvar();

  return novoAluno;
}

function editarAluno(raOriginal, novosDados) {
  const aluno = buscarAluno(raOriginal);

  if (!aluno) {
    throw new Error('Aluno não encontrado.');
  }

  const erros = validarAluno(novosDados, raOriginal);

  if (Object.keys(erros).length > 0) {
    throw new Error('Dados inválidos para edição.');
  }

  const raAntigo = aluno.ra;

  aluno.nome = novosDados.nome.trim();
  aluno.ra = String(novosDados.ra).trim();
  aluno.curso = novosDados.curso.trim();
  aluno.semestre = novosDados.semestre.trim();
  aluno.contato = novosDados.contato.trim();

  if (
    localStorage.getItem(CHAVE_ALUNO_ATUAL) === raAntigo
  ) {
    localStorage.setItem(CHAVE_ALUNO_ATUAL, aluno.ra);
  }

  salvar();

  return aluno;
}

function removerAluno(ra) {
  dados.alunos = dados.alunos.filter(
    aluno => aluno.ra !== String(ra)
  );

  salvar();
}

// ==============================
// OFERTAS
// ==============================

// Lista todas as ofertas
function listarOfertas() {
  return dados.ofertas;
}

// Busca uma oferta pelo ID
function buscarOferta(id) {
  return dados.ofertas.find(
    oferta => String(oferta.id) === String(id)
  );
}

// Valida os dados da oferta
function validarOferta(dadosOferta) {
  const erros = [];

  if (!dadosOferta.sentido) {
    erros.push({
      campo: 'sentido',
      mensagem: 'Selecione o sentido da carona.'
    });
  }

  if (!dadosOferta.regiao) {
    erros.push({
      campo: 'regiao',
      mensagem: 'Selecione uma região.'
    });
  }

  if (!dadosOferta.pontoEncontro ||
      !dadosOferta.pontoEncontro.trim()) {
    erros.push({
      campo: 'pontoEncontro',
      mensagem: 'Informe o ponto aproximado de encontro.'
    });
  }

  if (!dadosOferta.dias ||
      (Array.isArray(dadosOferta.dias) &&
       dadosOferta.dias.length === 0)) {
    erros.push({
      campo: 'dias',
      mensagem: 'Selecione pelo menos um dia da semana.'
    });
  }

  if (!dadosOferta.horarios) {
    erros.push({
      campo: 'horarios',
      mensagem: 'Selecione um horário.'
    });
  }

  if (
    dadosOferta.vagas === '' ||
    dadosOferta.vagas === null ||
    dadosOferta.vagas === undefined ||
    Number(dadosOferta.vagas) <= 0
  ) {
    erros.push({
      campo: 'vagas',
      mensagem: 'A quantidade de vagas deve ser maior que zero.'
    });
  }

  if (!dadosOferta.combustivel) {
    erros.push({
      campo: 'combustivel',
      mensagem: 'Selecione uma opção de combustível.'
    });
  }

  return erros;
}

// Adiciona uma oferta
function adicionarOferta(oferta) {
  // RN11: somente aluno cadastrado pode publicar.
  if (!buscarAluno(oferta.raMotorista)) {
    throw new Error('Somente alunos cadastrados podem publicar ofertas.');
  }

  // Verifica os campos obrigatórios.
  if (
    !oferta.sentido ||
    !oferta.regiao ||
    !oferta.pontoEncontro ||
    !oferta.dias ||
    !oferta.horarios ||
    !oferta.combustivel
  ) {
    throw new Error('Preencha todos os campos da oferta.');
  }

  // Verifica se a quantidade de vagas é válida.
  const quantidadeVagas = Number(oferta.vagas);

  if (!Number.isInteger(quantidadeVagas) || quantidadeVagas <= 0) {
    throw new Error('A quantidade de vagas deve ser maior que zero.');
  }

  const maiorId = dados.ofertas.reduce((maior, ofertaAtual) => {
  return Math.max(maior, Number(ofertaAtual.id) || 0);
}, 0);

const novaOferta = {
  ...oferta,
  id: maiorId + 1,
  vagas: Number(oferta.vagas),
  status: 'Ativa'
};

  // Adiciona a oferta à lista.
  dados.ofertas.push(novaOferta);

  // Salva os dados no localStorage.
  salvar();

  return novaOferta;
}

// Remove uma oferta pelo ID
function removerOferta(id) {
  dados.ofertas = dados.ofertas.filter(
    oferta => String(oferta.id) !== String(id)
  );

  salvar();
}

// Cancela uma oferta pelo ID
function cancelarOferta(id) {
  const oferta = buscarOferta(id);

  if (!oferta) {
    throw new Error("Oferta não encontrada.");
  }

  oferta.status = "Cancelada";

  salvar();
}

// Atualiza uma oferta pelo ID
function editarOferta(id, ofertaAtualizada) {
  const oferta = buscarOferta(id);

  if (!oferta) {
    throw new Error('Oferta não encontrada.');
  }

  if (temAceita(oferta)) {
    throw new Error('Não é possível editar uma oferta com solicitações aceitas.');
  }

  if (!ofertaAtualizada.sentido || !ofertaAtualizada.regiao || !ofertaAtualizada.vagas) {
    throw new Error('Preencha os dados obrigatórios da oferta.');
  }

  Object.assign(oferta, {
    ...ofertaAtualizada,
    id: oferta.id,
    raMotorista: oferta.raMotorista,
    vagas: Number(ofertaAtualizada.vagas)
  });

  salvar();

  return oferta;
}

function temAceita(oferta) {
  return dados.solicitacoes.some(
    solicitacao =>
      String(solicitacao.idOferta) === String(oferta.id) &&
      solicitacao.status === 'Aceita'
  );
}

// ==============================
// SOLICITAÇÕES
// ==============================

// Lista todas as solicitações
function listarSolicitacoes() {
  return dados.solicitacoes;
}

// Busca uma solicitação pelo ID
function buscarSolicitacao(id) {
  return dados.solicitacoes.find(
    solicitacao => String(solicitacao.id) === String(id)
  );
}

// Adiciona uma solicitação
function adicionarSolicitacao(solicitacao) {
  // RN11: somente aluno cadastrado pode solicitar
  if (!buscarAluno(solicitacao.raPassageiro)) {
    throw new Error('Somente alunos cadastrados podem solicitar caronas.');
  }

  const oferta = buscarOferta(solicitacao.idOferta);

  if (!oferta || oferta.status !== 'Ativa') {
    throw new Error('Oferta não encontrada ou indisponível.');
  }

  if (calcularVagasLivres(oferta.id) <= 0) {
    throw new Error('Não existem vagas disponíveis nesta oferta.');
  }

  const novaSolicitacao = {
    ...solicitacao,
    id: dados.solicitacoes.length
      ? Math.max(...dados.solicitacoes.map(solicitacao => Number(solicitacao.id))) + 1
      : 1,
    status: 'Pendente'
  };

  dados.solicitacoes.push(novaSolicitacao);

  salvar();

  return novaSolicitacao;
}

// Remove uma solicitação pelo ID
function removerSolicitacao(id) {
  dados.solicitacoes = dados.solicitacoes.filter(
    solicitacao => String(solicitacao.id) !== String(id)
  );

  salvar();
}

// Atualiza o status de uma solicitação
function atualizarStatusSolicitacao(id, novoStatus) {
  const solicitacao = buscarSolicitacao(id);

  if (!solicitacao) {
    throw new Error('Solicitação não encontrada.');
  }

  const statusPermitidos = [
    'Pendente',
    'Aceita',
    'Recusada',
    'Cancelada'
  ];

  if (!statusPermitidos.includes(novoStatus)) {
    throw new Error('Status inválido.');
  }

  if (novoStatus === 'Aceita') {
    const oferta = buscarOferta(solicitacao.idOferta);

    if (!oferta || calcularVagasLivres(oferta.id) <= 0) {
      throw new Error('Não existem vagas disponíveis.');
    }
  }

  solicitacao.status = novoStatus;

  salvar();
}

// ==============================
// REGRAS DE NEGÓCIO
// ==============================

// RN14: calcula vagas descontando solicitações aceitas
function calcularVagasLivres(idOferta) {
  const oferta = buscarOferta(idOferta);

  if (!oferta) {
    return 0;
  }

  const vagasOcupadas = dados.solicitacoes.filter(
    solicitacao =>
      String(solicitacao.idOferta) === String(idOferta) &&
      solicitacao.status === 'Aceita'
  ).length;

  return Math.max(0, Number(oferta.vagas) - vagasOcupadas);
}

// ==============================
// ALUNO EM USO
// ==============================

// Seleciona o aluno que está utilizando o sistema
function selecionarAlunoAtual(ra) {
  if (!buscarAluno(ra)) {
    throw new Error('Aluno não encontrado.');
  }

  localStorage.setItem(CHAVE_ALUNO_ATUAL, String(ra));
}

// Recupera o aluno atualmente selecionado
function obterAlunoAtual() {
  const ra = localStorage.getItem(CHAVE_ALUNO_ATUAL);

  if (!ra) {
    return null;
  }

  return buscarAluno(ra) || null;
}
