const CHAVE_DADOS = 'fatec_caronas_dados';

function salvar() {
  localStorage.setItem(CHAVE_DADOS, JSON.stringify(dados));
}

function carregar() {
  const dadosSalvos = localStorage.getItem(CHAVE_DADOS);

  if (dadosSalvos) {
    try {
      const dadosLidos = JSON.parse(dadosSalvos);

      if (atualizarDadosAntigos(dadosLidos)) {
        dados = dadosLidos;
        salvar();
      }

      return dadosLidos;
    } catch (erro) {
      console.error('Erro ao ler os dados salvos:', erro);
    }
  }

  dados = criarDadosIniciais();
  salvar();

  return dados;
}

function restaurarDadosIniciais() {
  dados = criarDadosIniciais();
  salvar();
}

dados = carregar();
