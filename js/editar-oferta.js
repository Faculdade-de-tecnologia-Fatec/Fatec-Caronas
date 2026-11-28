const params = new URLSearchParams(window.location.search);
const idOferta = params.get('id');

const tituloPagina = document.querySelector('.publicar-cabecalho h1');
const conteudoEditarOferta = document.getElementById('conteudo-editar-oferta');
const ofertaNaoEncontrada = document.getElementById('oferta-nao-encontrada');
const formularioOferta = document.getElementById('formulario-oferta');
const avisoEdicaoBloqueada = document.getElementById('aviso-edicao-bloqueada');

function exibirOfertaIndisponivel(titulo, mensagem, acessoNegado = false) {
  conteudoEditarOferta.hidden = true;
  ofertaNaoEncontrada.hidden = false;
  ofertaNaoEncontrada.classList.toggle('editar-indisponivel--acesso-negado', acessoNegado);
  ofertaNaoEncontrada.classList.toggle('editar-indisponivel--nao-encontrada', !acessoNegado);
  document.getElementById('indicador-acesso-negado').hidden = !acessoNegado;
  document.getElementById('etiqueta-acesso-negado').hidden = !acessoNegado;
  document.getElementById('indicador-nao-encontrada').hidden = acessoNegado;
  document.getElementById('etiqueta-nao-encontrada').hidden = acessoNegado;

  tituloPagina.textContent = titulo;
  ofertaNaoEncontrada.querySelector('h2').textContent = titulo;

  if (mensagem) {
    ofertaNaoEncontrada.querySelector('h2 + p').textContent = mensagem;
  }
}

function podeEditar(oferta, alunoAtual) {
  return alunoAtual && String(alunoAtual.ra) === String(oferta.raMotorista);
}

function aplicarRestricoes(oferta) {
  const edicaoRestrita = temAceita(oferta);

  avisoEdicaoBloqueada.hidden = !edicaoRestrita;

  formularioOferta.querySelectorAll('input[name="sentido"], input[name="dias"]').forEach(campo => {
    campo.disabled = edicaoRestrita;
  });

  formularioOferta.elements.namedItem('horarioIda').disabled = edicaoRestrita;
  formularioOferta.elements.namedItem('horarioVolta').disabled = edicaoRestrita;
}

function carregarOferta() {
  const oferta = buscarOferta(idOferta);

  if (!oferta) {
    exibirOfertaIndisponivel('Oferta não encontrada');
    return;
  }

  if (!podeEditar(oferta, obterAlunoAtual())) {
    exibirOfertaIndisponivel(
      'Acesso não permitido',
      'Você não pode editar uma oferta de outro aluno.',
      true
    );
    return;
  }

  if (oferta.status !== 'Ativa') {
    exibirOfertaIndisponivel(
      'Oferta indisponível',
      'Esta oferta não pode ser editada.'
    );
    return;
  }

  conteudoEditarOferta.hidden = false;
  ofertaNaoEncontrada.hidden = true;

  preencherFormularioOferta(formularioOferta, oferta);
  aplicarRestricoes(oferta);
  iniciarFormularioOferta(formularioOferta);
}

function obterDadosEditados(oferta) {
  const dadosFormulario = lerFormularioOferta(formularioOferta);

  if (!temAceita(oferta)) {
    return dadosFormulario;
  }

  return {
    ...dadosFormulario,
    sentido: oferta.sentido,
    dias: oferta.dias,
    horarioIda: oferta.horarioIda,
    horarioVolta: oferta.horarioVolta
  };
}

function validarEdicao(oferta, dadosEditados) {
  const erros = validarOferta(dadosEditados);
  const vagasOcupadas = Number(oferta.vagas) - calcularVagasLivres(oferta.id);

  if (Number(dadosEditados.vagas) < vagasOcupadas) {
    erros.push({
      campo: 'vagas',
      mensagem: `A oferta possui ${vagasOcupadas} ${vagasOcupadas === 1 ? 'vaga ocupada' : 'vagas ocupadas'}.`
    });
  }

  erros.forEach(erro => {
    mostrarErro(formularioOferta, erro.campo, erro.mensagem);
  });

  return erros.length === 0;
}

function salvarAlteracoes() {
  limparTodosErros(formularioOferta);

  try {
    const oferta = buscarOferta(idOferta);

    if (!oferta) {
      throw new Error('Oferta não encontrada.');
    }

    if (oferta.status !== 'Ativa') {
      throw new Error('Esta oferta não pode ser editada.');
    }

    if (!podeEditar(oferta, obterAlunoAtual())) {
      throw new Error('Você não pode editar esta oferta.');
    }

    const dadosEditados = obterDadosEditados(oferta);

    if (!validarEdicao(oferta, dadosEditados)) return;

    editarOferta(idOferta, dadosEditados);

    window.location.href = 'ofertas.html';
  } catch (erro) {
    mostrarErro(formularioOferta, 'geral', erro.message);
  }
}

formularioOferta.addEventListener('submit', evento => {
  evento.preventDefault();
  salvarAlteracoes();
});

carregarOferta();
