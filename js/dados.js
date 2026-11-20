
const CHAVE_DADOS = 'fatec_caronas_dados';
const CHAVE_ALUNO_ATUAL = 'fatec_caronas_aluno_atual';

// Estrutura inicial com dados de exemplo
function criarDadosIniciais() {
  return {
    alunos: [
      {
        ra: '2026001',
        nome: 'Ana Silva',
        curso: 'Desenvolvimento de Software Multiplataforma',
        semestre: '1º semestre',
        contato: 'ana@email.com'
      },
      {
        ra: '2026002',
        nome: 'Carlos Souza',
        curso: 'Desenvolvimento de Software Multiplataforma',
        semestre: '2º semestre',
        contato: '11999990001'
      },
      {
        ra: '2026003',
        nome: 'Mariana Oliveira',
        curso: 'Gestão Empresarial',
        semestre: '3º semestre',
        contato: 'mariana@email.com'
      },
      {
        ra: '2026004',
        nome: 'Pedro Santos',
        curso: 'Desenvolvimento de Software Multiplataforma',
        semestre: '4º semestre',
        contato: '11999990002'
      },
      {
        ra: '2026005',
        nome: 'Juliana Costa',
        curso: 'Gestão Empresarial',
        semestre: '2º semestre',
        contato: 'juliana@email.com'
      }
    ],

    ofertas: [
      {
        id: 1,
        raMotorista: '2026001',
        sentido: 'Atibaia → Fatec',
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
        sentido: 'Bragança Paulista → Fatec',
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
        sentido: 'Piracaia → Atibaia',
        regiao: 'Jardim Europa',
        pontoEncontro: 'Entrada do bairro',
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
// Carrega os dados do localStorage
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

// Salva os dados no localStorage
function salvar() {
  localStorage.setItem(CHAVE_DADOS, JSON.stringify(dados));
}


// Inicializa os dados do sistema
dados = carregar();


// ==============================
// ALUNOS
// ==============================

// Lista todos os alunos
function listarAlunos() {
  return dados.alunos;
}

// Busca um aluno pelo RA
function buscarAluno(ra) {
  return dados.alunos.find(
    aluno => aluno.ra === String(ra)
  );
}

// Valida os campos e verifica RA duplicado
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

// Adiciona um aluno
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

// Edita um aluno existente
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

  // Atualiza o aluno selecionado, caso o RA tenha mudado
  if (
    localStorage.getItem(CHAVE_ALUNO_ATUAL) === raAntigo
  ) {
    localStorage.setItem(CHAVE_ALUNO_ATUAL, aluno.ra);
  }

  salvar();

  return aluno;
}

// Remove um aluno pelo RA
function removerAluno(ra) {
  dados.alunos = dados.alunos.filter(
    aluno => aluno.ra !== String(ra)
  );

  salvar();
}
