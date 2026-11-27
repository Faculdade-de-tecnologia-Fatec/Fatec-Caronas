const params = new URLSearchParams(window.location.search);
const idOferta = params.get('id');

// Elementos da página
const tituloPagina = document.querySelector('.publicar-cabecalho h1');
const conteudoEditarOferta = document.getElementById('conteudo-editar-oferta');
const ofertaNaoEncontrada = document.getElementById('oferta-nao-encontrada');

// RF08: Formulário de edição
const formularioOferta = document.getElementById('formulario-oferta');

// Sentido da carona
const sentidoIda = document.getElementById('sentido-ida');
const sentidoVolta = document.getElementById('sentido-volta');
const opcoesSentido = document.querySelectorAll('input[name="sentido"]');

// Informações do trajeto
const regiao = document.getElementById('regiao');
const campus = document.getElementById('campus');
const cidade = document.getElementById('cidade');
const rotuloRegiao = document.getElementById('rotulo-regiao');
const rotuloCampus = document.getElementById('rotulo-campus');
const rotuloCidade = document.getElementById('rotulo-cidade');
const pontoEncontro = document.getElementById('pontoEncontro');

// Informações da oferta
const horarios = document.getElementById('horarios');
const vagas = document.getElementById('vagas');
const dias = document.querySelectorAll('input[name="dias"]');
const combustivel = document.getElementById('combustivel');

// RN15: Aviso de restrição de edição
const avisoEdicaoBloqueada = document.getElementById('aviso-edicao-bloqueada');

// Mensagens de erro
const erroSentido = document.getElementById('erro-sentido');
const erroRegiao = document.getElementById('erro-regiao');
const erroCidade = document.getElementById('erro-cidade');
const erroHorarios = document.getElementById('erro-horarios');
const erroVagas = document.getElementById('erro-vagas');
const erroPontoEncontro = document.getElementById('erro-pontoEncontro');
const erroDias = document.getElementById('erro-dias');
const erroCombustivel = document.getElementById('erro-combustivel');
const erroGeral = document.getElementById('erro-geral');

// Resumo lateral da carona
const resumoOrigem = document.getElementById('resumo-origem');
const resumoOrigemDescricao = document.getElementById('resumo-origem-descricao');
const resumoDestino = document.getElementById('resumo-destino');
const resumoDestinoDescricao = document.getElementById('resumo-destino-descricao');
const resumoHorario = document.getElementById('resumo-horario');
const resumoVagas = document.getElementById('resumo-vagas');

// Botões
const botaoSalvarAlteracoes = document.getElementById('salvar-alteracoes');
const botaoVoltar = document.querySelector('.publicar-acoes a');

// Atualiza o resumo ao modificar o formulário
formularioOferta.addEventListener('input', atualizarResumo);

// Atualiza os rótulos ao alterar o sentido
opcoesSentido.forEach(opcao => {
    opcao.addEventListener('change', atualizarSentido);
});

// RF08: Processa o formulário de edição
formularioOferta.addEventListener('submit', (e) => {
    e.preventDefault();
    salvarAlteracoes();
});

// RF08: Carrega os dados da oferta existente
function carregarOferta() {
    const oferta = buscarOferta(idOferta);
    const alunoAtual = obterAlunoAtual();

    if (!oferta) {
        conteudoEditarOferta.hidden = true;
        ofertaNaoEncontrada.hidden = false;
        ofertaNaoEncontrada.classList.add('editar-indisponivel--nao-encontrada');
        ofertaNaoEncontrada.classList.remove('editar-indisponivel--acesso-negado');
        document.getElementById('indicador-acesso-negado').hidden = true;
        document.getElementById('etiqueta-acesso-negado').hidden = true;
        document.getElementById('indicador-nao-encontrada').hidden = false;
        document.getElementById('etiqueta-nao-encontrada').hidden = false;
        tituloPagina.textContent = 'Oferta não encontrada';
        return;
    }

    // RN11: Somente o responsável pode editar a oferta
    if (!alunoAtual ||
        String(alunoAtual.ra) !== String(oferta.raMotorista)) {
        exibirOfertaIndisponivel(
            'Acesso não permitido',
            'Você não pode editar uma oferta de outro aluno.',
            true
        );
        return;
    }

    // RN09: Impede a edição de ofertas canceladas
    if (oferta.status !== 'Ativa') {
        exibirOfertaIndisponivel(
            'Oferta indisponível',
            'Esta oferta não pode ser editada.'
        );
        return;
    }

    conteudoEditarOferta.hidden = false;
    ofertaNaoEncontrada.hidden = true;

    const [origem, destino] = oferta.sentido
        .split('→')
        .map(local => local.trim());

    // Identifica o sentido e preenche a cidade
    if (destino.toLowerCase().includes('fatec')) {
        sentidoIda.checked = true;
        cidade.value = origem;
    } else if (origem.toLowerCase().includes('fatec')) {
        sentidoVolta.checked = true;
        cidade.value = destino;
    }

    selecionarOpcao(regiao, oferta.regiao);
    selecionarOpcao(combustivel, oferta.combustivel);

    pontoEncontro.value = oferta.pontoEncontro;
    horarios.value = oferta.horarios;
    vagas.value = oferta.vagas;

    dias.forEach(dia => {
        dia.checked = verificarDia(oferta.dias, dia.value);
    });

    // RN15: Aplica as restrições de edição
    aplicarRestricoes(oferta);

    atualizarSentido();
    atualizarResumo();
}

function selecionarOpcao(elemento, valor) {
    if (!valor) return;

    const opcaoExistente = [...elemento.options].some(
        opcao => opcao.value === valor
    );

    if (!opcaoExistente) {
        const option = document.createElement('option');
        option.value = valor;
        option.textContent = valor;
        elemento.appendChild(option);
    }

    elemento.value = valor;
}

function exibirOfertaIndisponivel(titulo, mensagem, acessoNegado = false) {
    conteudoEditarOferta.hidden = true;
    ofertaNaoEncontrada.hidden = false;
    ofertaNaoEncontrada.classList.toggle('editar-indisponivel--acesso-negado', acessoNegado);
    ofertaNaoEncontrada.classList.remove('editar-indisponivel--nao-encontrada');
    document.getElementById('indicador-acesso-negado').hidden = !acessoNegado;
    document.getElementById('etiqueta-acesso-negado').hidden = !acessoNegado;
    document.getElementById('indicador-nao-encontrada').hidden = true;
    document.getElementById('etiqueta-nao-encontrada').hidden = true;

    tituloPagina.textContent = titulo;
    ofertaNaoEncontrada.querySelector('h2').textContent = titulo;
    ofertaNaoEncontrada.querySelector('p').textContent = mensagem;
}

// RN15: Bloqueia campos quando existem solicitações aceitas
function aplicarRestricoes(oferta) {
    const edicaoRestrita = temAceita(oferta);

    avisoEdicaoBloqueada.hidden = !edicaoRestrita;

    opcoesSentido.forEach(opcao => {
        opcao.disabled = edicaoRestrita;
    });

    dias.forEach(dia => {
        dia.disabled = edicaoRestrita;
    });

    cidade.disabled = edicaoRestrita;
    horarios.disabled = edicaoRestrita;

    botaoSalvarAlteracoes.disabled = false;
}

function atualizarSentido() {
    if (sentidoIda.checked) {
        rotuloRegiao.textContent = 'Origem · região';
        rotuloCidade.textContent = 'Cidade de origem';
        rotuloCampus.textContent = 'Destino';
    } else if (sentidoVolta.checked) {
        rotuloRegiao.textContent = 'Destino · região';
        rotuloCidade.textContent = 'Cidade de destino';
        rotuloCampus.textContent = 'Origem';
    }

    atualizarResumo();
}

function atualizarResumo() {
    const origem = sentidoIda.checked
        ? cidade.value
        : campus.value;

    const destino = sentidoIda.checked
        ? campus.value
        : cidade.value;

    resumoOrigem.textContent = origem || 'Origem';
    resumoDestino.textContent = destino || 'Destino';

    resumoOrigemDescricao.textContent = sentidoIda.checked
        ? pontoEncontro.value || 'Encontro em local público'
        : 'Entrada principal do campus';

    resumoDestinoDescricao.textContent = sentidoIda.checked
        ? 'Entrada principal do campus'
        : pontoEncontro.value || 'Destino da carona';

    const diasSelecionados = [...dias]
        .filter(dia => dia.checked)
        .map(dia => dia.value);

    resumoHorario.textContent = [
        diasSelecionados.join(', '),
        horarios.value
    ].filter(Boolean).join(' · ');

    const quantidadeVagas = Number(vagas.value);

    resumoVagas.textContent =
        `${quantidadeVagas} ${quantidadeVagas === 1 ? 'vaga' : 'vagas'}`;
}

// RF08: Recupera os dados editados
function obterDadosEditados(oferta) {
    const edicaoRestrita = temAceita(oferta);

    const sentido = sentidoIda.checked
        ? `${cidade.value.trim()} → ${campus.value}`
        : `${campus.value} → ${cidade.value.trim()}`;

    const diasSelecionados = [...dias]
        .filter(dia => dia.checked)
        .map(dia => dia.value);

    const diasOriginais = [...dias]
        .filter(dia => verificarDia(oferta.dias, dia.value))
        .map(dia => dia.value);

    const mesmosDias =
        diasSelecionados.join(', ') === diasOriginais.join(', ');

    const [origem, destino] = oferta.sentido
        .split('→')
        .map(local => local.trim());

    const idaOriginal = destino.toLowerCase().includes('fatec');

    const cidadeOriginal = idaOriginal ? origem : destino;

    const mesmoTrajeto =
        sentidoIda.checked === idaOriginal &&
        cidade.value.trim() === cidadeOriginal;

    return {
        ...oferta,

        // RN15: Preserva os campos bloqueados e os
        sentido: edicaoRestrita || mesmoTrajeto
            ? oferta.sentido
            : sentido,

        dias: edicaoRestrita || mesmosDias
            ? oferta.dias
            : diasSelecionados.join(', '),

        horarios: edicaoRestrita
            ? oferta.horarios
            : horarios.value,

        regiao: regiao.value,
        pontoEncontro: pontoEncontro.value.trim(),
        vagas: Number(vagas.value),
        combustivel: combustivel.value
    };
}

function limparErros() {
    formularioOferta.querySelectorAll('.mensagem-erro')
        .forEach(elemento => {
            elemento.textContent = '';
        });
}

// RF08, RN02 e RN03: Valida os campos da edição
function validarEdicao(oferta) {
    limparErros();

    let valido = true;

    if (!sentidoIda.checked && !sentidoVolta.checked) {
        erroSentido.textContent = 'Selecione o sentido da carona.';
        valido = false;
    }

    if (!cidade.value.trim()) {
        erroCidade.textContent = 'Informe uma cidade.';
        valido = false;
    }

    if (!regiao.value) {
        erroRegiao.textContent = 'Selecione uma região.';
        valido = false;
    }

    if (!pontoEncontro.value.trim()) {
        erroPontoEncontro.textContent = 'Informe o ponto de encontro.';
        valido = false;
    }

    if (!horarios.value) {
        erroHorarios.textContent = 'Informe o horário de saída.';
        valido = false;
    }

    if (!Number.isInteger(Number(vagas.value)) ||
        Number(vagas.value) < 1) {
        erroVagas.textContent = 'Informe uma quantidade válida de vagas.';
        valido = false;
    }

    if (![...dias].some(dia => dia.checked)) {
        erroDias.textContent = 'Selecione pelo menos um dia.';
        valido = false;
    }

    if (!combustivel.value) {
        erroCombustivel.textContent = 'Selecione uma opção.';
        valido = false;
    }

    // RN15: Impede reduzir as vagas abaixo da ocupação atual
    const vagasOcupadas =
        Number(oferta.vagas) - calcularVagasLivres(oferta.id);

    if (Number(vagas.value) < vagasOcupadas) {
        erroVagas.textContent =
            `A oferta possui ${vagasOcupadas} vagas ocupadas.`;

        valido = false;
    }

    return valido;
}

// RF08: Salva as alterações na oferta existente
function salvarAlteracoes() {
    limparErros();

    try {
        const oferta = buscarOferta(idOferta);
        const alunoAtual = obterAlunoAtual();

        if (!oferta) {
            throw new Error('Oferta não encontrada.');
        }

        // RN09: Verifica novamente o status da oferta
        if (oferta.status !== 'Ativa') {
            throw new Error('Esta oferta não pode ser editada.');
        }

        // RN11: Verifica novamente o responsável pela oferta
        if (!alunoAtual ||
            String(alunoAtual.ra) !== String(oferta.raMotorista)) {
            throw new Error('Você não pode editar esta oferta.');
        }

        if (!validarEdicao(oferta)) return;

        const dadosEditados = obterDadosEditados(oferta);

        editarOferta(idOferta, dadosEditados);

        window.location.href = 'ofertas.html';

    } catch (error) {
        erroGeral.textContent = error.message;
        erroGeral.hidden = false;
    }
}

function normalizar(texto) {
    return String(texto || '')
        .trim()
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

function verificarDia(diasOferta, diaPesquisado) {
    const pesquisa = normalizar(diaPesquisado);

    if (Array.isArray(diasOferta)) {
        return diasOferta.map(normalizar).includes(pesquisa);
    }

    const diasNormalizados = normalizar(diasOferta)
        .replace(/-feira/g, '');

    if (diasNormalizados === 'todos os dias') {
        return true;
    }

    if (diasNormalizados === 'segunda a sexta') {
        return ['segunda', 'terca', 'quarta', 'quinta', 'sexta']
            .includes(pesquisa);
    }

    return diasNormalizados
        .split(/,|\s+e\s+/)
        .map(normalizar)
        .includes(pesquisa);
}

carregarOferta();