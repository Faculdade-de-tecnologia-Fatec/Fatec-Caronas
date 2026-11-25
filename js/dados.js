const CHAVE_DADOS = 'fatec_caronas_dados';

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

dados = carregar();
