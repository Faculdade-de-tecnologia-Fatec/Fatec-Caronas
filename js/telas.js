
const telas = {
  // ==============================
  // INÍCIO
  // ==============================

  inicio() {
    return criarTela(`
      <section class="cartao">
        <h1>FATEC Caronas</h1>
        <p>Bem-vindo ao sistema de caronas da comunidade acadêmica.</p>
        <p>Encontre caronas, ofereça vagas e conecte-se com outros alunos.</p>
      </section>

      <section class="cartao">
        <h2>Como funciona?</h2>
        <p>Consulte as ofertas disponíveis ou publique uma carona para compartilhar seu trajeto.</p>
      </section>
    `);
  },

  // ==============================
  // ALUNOS
  // ==============================

  alunos() {
    const alunos = listarAlunos();

    const elemento = criarTela(`
      <section class="cartao">
        <h1>Alunos cadastrados</h1>
        <p>Consulte os alunos registrados no sistema.</p>

        <button type="button" class="botao" id="cadastrar-aluno">
          Cadastrar aluno
        </button>

        <div class="lista">
          ${alunos.length
            ? alunos.map(aluno => `
              <article class="cartao">
                <h3>${escaparHTML(aluno.nome)}</h3>
                <p><strong>RA:</strong> ${escaparHTML(aluno.ra)}</p>
                <p><strong>Curso:</strong> ${escaparHTML(aluno.curso)}</p>
                <p><strong>Semestre:</strong> ${escaparHTML(aluno.semestre)}</p>
                <p><strong>Contato:</strong> ${escaparHTML(aluno.contato)}</p>

                <button
                  type="button"
                  class="botao"
                  data-editar="${escaparHTML(aluno.ra)}"
                >
                  Editar
                </button>
              </article>
            `).join('')
            : '<p>Nenhum aluno cadastrado.</p>'
          }
        </div>
      </section>
    `);

    elemento.querySelector('#cadastrar-aluno')
      .addEventListener('click', () => {
        navegar('cadastroAluno');
      });

    elemento.querySelectorAll('[data-editar]').forEach(botao => {
      botao.addEventListener('click', () => {
        navegar('editarAluno', botao.dataset.editar);
      });
    });

    return elemento;
  },

  // ==============================
  // CADASTRO E EDIÇÃO DE ALUNO
  // ==============================

  cadastroAluno() {
    return telas.formularioAluno();
  },

  editarAluno(ra) {
    return telas.formularioAluno(ra);
  },

  formularioAluno(raOriginal = null) {
    const aluno = raOriginal ? buscarAluno(raOriginal) : null;

    if (raOriginal && !aluno) {
      const elemento = criarTela(`
        <section class="cartao">
          <h1>Aluno não encontrado</h1>
          <p>Não foi possível localizar o aluno solicitado.</p>

          <button type="button" class="botao" id="voltar-alunos">
            Voltar
          </button>
        </section>
      `);

      elemento.querySelector('#voltar-alunos')
        .addEventListener('click', () => {
          navegar('alunos');
        });

      return elemento;
    }

    const elemento = criarTela(`
      <section class="cartao formulario">

        <header class="formulario__cabecalho">
          <h1>${aluno ? 'Editar aluno' : 'Cadastrar aluno'}</h1>

          <p>
            ${aluno
              ? 'Atualize suas informações cadastrais.'
              : 'Preencha os campos abaixo para cadastrar um aluno no FATEC Caronas.'
            }
          </p>
        </header>

        <form id="formulario-aluno" novalidate>

          <div class="formulario__campos">

            <div class="formulario__campo formulario__campo--completo">
              <label class="formulario__label" for="nome">
                Nome completo
              </label>

              <input
                class="formulario__input"
                type="text"
                id="nome"
                name="nome"
                placeholder="Digite seu nome completo"
                value="${escaparHTML(aluno?.nome || '')}"
                required
              >

              <small class="formulario__mensagem" id="erro-nome"></small>
            </div>

            <div class="formulario__campo">
              <label class="formulario__label" for="ra">
                Registro Acadêmico (RA)
              </label>

              <input
                class="formulario__input"
                type="text"
                id="ra"
                name="ra"
                placeholder="Digite seu RA"
                value="${escaparHTML(aluno?.ra || '')}"
                required
              >

              <small class="formulario__mensagem" id="erro-ra"></small>
            </div>

            <div class="formulario__campo">
              <label class="formulario__label" for="curso">
                Curso
              </label>

              <input
                class="formulario__input"
                type="text"
                id="curso"
                name="curso"
                placeholder="Digite seu curso"
                value="${escaparHTML(aluno?.curso || '')}"
                required
              >

              <small class="formulario__mensagem" id="erro-curso"></small>
            </div>

            <div class="formulario__campo">
              <label class="formulario__label" for="semestre">
                Semestre
              </label>

              <input
                class="formulario__input"
                type="text"
                id="semestre"
                name="semestre"
                placeholder="Ex.: 1º semestre"
                value="${escaparHTML(aluno?.semestre || '')}"
                required
              >

              <small class="formulario__mensagem" id="erro-semestre"></small>
            </div>

            <div class="formulario__campo">
              <label class="formulario__label" for="contato">
                Contato
              </label>

              <input
                class="formulario__input"
                type="text"
                id="contato"
                name="contato"
                placeholder="Telefone ou WhatsApp"
                value="${escaparHTML(aluno?.contato || '')}"
                required
              >

              <small class="formulario__mensagem" id="erro-contato"></small>
            </div>

          </div>

          <div class="formulario__aviso">
            Todos os campos são obrigatórios. Confira seus dados antes de salvar.
          </div>

          <div class="formulario__acoes">

            <button
              type="button"
              class="formulario__botao formulario__botao--secundario"
              id="cancelar-aluno"
            >
              Cancelar
            </button>

            <button
              type="submit"
              class="formulario__botao formulario__botao--primario"
            >
              ${aluno ? 'Salvar alterações' : 'Cadastrar aluno'}
            </button>

          </div>

        </form>
      </section>
    `);

    const form = elemento.querySelector('#formulario-aluno');

    form.addEventListener('submit', event => {
      event.preventDefault();

      const dadosFormulario = {
        nome: form.elements.namedItem('nome').value.trim(),
        ra: form.elements.namedItem('ra').value.trim(),
        curso: form.elements.namedItem('curso').value.trim(),
        semestre: form.elements.namedItem('semestre').value.trim(),
        contato: form.elements.namedItem('contato').value.trim()
      };

      const erros = validarAluno(dadosFormulario, raOriginal) || {};

      const campos = [
        'nome',
        'ra',
        'curso',
        'semestre',
        'contato'
      ];

      // Limpa os erros anteriores
      campos.forEach(campo => {
        const input = form.elements.namedItem(campo);
        const mensagem = elemento.querySelector(`#erro-${campo}`);

        input.classList.remove('formulario__input--erro');
        mensagem.classList.remove('formulario__mensagem--erro');
        mensagem.textContent = '';
      });

      // Exibe os erros de validação
      campos.forEach(campo => {
        const mensagemErro = erros[campo];

        if (mensagemErro) {
          const input = form.elements.namedItem(campo);
          const mensagem = elemento.querySelector(`#erro-${campo}`);

          input.classList.add('formulario__input--erro');
          mensagem.classList.add('formulario__mensagem--erro');
          mensagem.textContent = mensagemErro;
        }
      });

      // Impede o envio se houver algum erro
      if (Object.values(erros).some(Boolean)) {
        return;
      }

      try {
        if (aluno) {
          editarAluno(raOriginal, dadosFormulario);
        } else {
          adicionarAluno(dadosFormulario);
        }

        navegar('alunos');

      } catch (erro) {
        alert(erro.message);
      }
    });

    elemento.querySelector('#cancelar-aluno')
      .addEventListener('click', () => {
        navegar('alunos');
      });

    return elemento;
  },

  // ==============================
  // OFERTAS
  // ==============================

  ofertas() {
    const ofertas = listarOfertas();

    return criarTela(`
      <section class="cartao">
        <h1>Ofertas de carona</h1>
        <p>Confira as caronas cadastradas pelos alunos.</p>

        <div class="lista">
          ${ofertas.length
            ? ofertas.map(oferta => {
              const motorista = buscarAluno(oferta.raMotorista);
              const vagasLivres = calcularVagasLivres(oferta.id);

              return `
                <article class="cartao">
                  <h3>${escaparHTML(oferta.sentido)}</h3>
                  <p><strong>Motorista:</strong> ${escaparHTML(motorista?.nome || oferta.raMotorista)}</p>
                  <p><strong>Região:</strong> ${escaparHTML(oferta.regiao)}</p>
                  <p><strong>Encontro:</strong> ${escaparHTML(oferta.pontoEncontro)}</p>
                  <p><strong>Dias:</strong> ${escaparHTML(oferta.dias)}</p>
                  <p><strong>Horários:</strong> ${escaparHTML(oferta.horarios)}</p>
                  <p><strong>Vagas disponíveis:</strong> ${vagasLivres}</p>
                  <p><strong>Combustível:</strong> ${escaparHTML(oferta.combustivel)}</p>
                  <span class="chip">${escaparHTML(oferta.status)}</span>
                </article>
              `;
            }).join('')
            : '<p>Nenhuma oferta cadastrada.</p>'
          }
        </div>
      </section>
    `);
  },

  // ==============================
  // SOLICITAÇÕES
  // ==============================

  solicitacoes() {
    const solicitacoes = listarSolicitacoes();

    return criarTela(`
      <section class="cartao">
        <h1>Solicitações</h1>
        <p>Acompanhe as solicitações de carona.</p>

        <div class="lista">
          ${solicitacoes.length
            ? solicitacoes.map(solicitacao => {
              const aluno = buscarAluno(solicitacao.raPassageiro);
              const oferta = buscarOferta(solicitacao.idOferta);

              return `
                <article class="cartao">
                  <h3>Solicitação #${escaparHTML(solicitacao.id)}</h3>
                  <p><strong>Passageiro:</strong> ${escaparHTML(aluno?.nome || solicitacao.raPassageiro)}</p>
                  <p><strong>Oferta:</strong> ${escaparHTML(oferta?.sentido || 'Oferta não encontrada')}</p>
                  <p><strong>Tipo:</strong> ${escaparHTML(solicitacao.tipo)}</p>
                  <p><strong>Data:</strong> ${escaparHTML(solicitacao.data)}</p>
                  <span class="chip">${escaparHTML(solicitacao.status)}</span>
                </article>
              `;
            }).join('')
            : '<p>Nenhuma solicitação cadastrada.</p>'
          }
        </div>
      </section>
    `);
  },

  // ==============================
  // MINHA CONTA
  // ==============================

  conta() {
    const aluno = obterAlunoAtual();

    return criarTela(`
      <section class="cartao">
        <h1>Minha conta</h1>

        ${aluno ? `
          <h2>${escaparHTML(aluno.nome)}</h2>
          <p><strong>RA:</strong> ${escaparHTML(aluno.ra)}</p>
          <p><strong>Curso:</strong> ${escaparHTML(aluno.curso)}</p>
          <p><strong>Semestre:</strong> ${escaparHTML(aluno.semestre)}</p>
          <p><strong>Contato:</strong> ${escaparHTML(aluno.contato)}</p>
        ` : `
          <p>Nenhum aluno selecionado.</p>
        `}
      </section>
    `);
  }
};


// ==============================
// FUNÇÕES AUXILIARES
// ==============================

function criarTela(conteudo) {
  const elemento = document.createElement('div');
  elemento.innerHTML = conteudo;
  return elemento;
}

function escaparHTML(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[caractere]);
}
