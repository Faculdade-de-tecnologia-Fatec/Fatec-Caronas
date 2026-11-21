
const telas = {
<<<<<<< HEAD
  // =====================================
  // TELA INICIAL
  // =====================================
=======
  // ==============================
  // INÍCIO
  // ==============================

>>>>>>> ff7345d829a0c809c35cc739c3b8f44c555abf0b
  inicio() {
    const elemento = criarTela(`
      <section class="cartao">
        <h1>FATEC Caronas</h1>
        <p>Encontre caronas disponíveis para chegar à FATEC.</p>

        <button type="button" class="botao" id="buscar-caronas">
          Buscar caronas
        </button>
      </section>
    `);

    // Captura o clique no botão.
    elemento.querySelector('#buscar-caronas')
      .addEventListener('click', () => {
        navegar('resultados');
      });

    return elemento;
  },

<<<<<<< HEAD
  // =====================================
  // TELA DE ALUNOS
  // =====================================
=======
  // ==============================
  // ALUNOS
  // ==============================

>>>>>>> ff7345d829a0c809c35cc739c3b8f44c555abf0b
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

<<<<<<< HEAD
  // =====================================
  // TELA DE OFERTAS
  // =====================================
 resultados() {
  const elemento = criarTela(`
    <section class="pagina-resultados">
      <div class="cabecalho-pagina">
        <div>
          <h1>Resultados</h1>
          <p>Encontre quem vai pelo mesmo caminho que você.</p>
        </div>
      </div>
=======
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
>>>>>>> ff7345d829a0c809c35cc739c3b8f44c555abf0b

      <div class="resultados-layout">

        <aside class="cartao filtros-card">
          <h2>Refine sua busca</h2>

          <div class="campo">
            <label class="campo__label" for="filtro-sentido">Sentido</label>
            <select class="campo__input" id="filtro-sentido">
              <option value="">Todos</option>
              <option value="ida">Ida para a FATEC</option>
              <option value="volta">Volta da FATEC</option>
            </select>
          </div>

          <div class="campo">
            <label class="campo__label" for="filtro-regiao">Região</label>
            <select class="campo__input" id="filtro-regiao">
              <option value="">Todas as regiões</option>
              <option value="Centro">Centro</option>
              <option value="Alvinópolis">Alvinópolis</option>
              <option value="Jardim Imperial">Jardim Imperial</option>
              <option value="Caetetuba">Caetetuba</option>
            </select>
          </div>

          <div class="campo">
            <label class="campo__label" for="filtro-dia">Dia da semana</label>
            <select class="campo__input" id="filtro-dia">
              <option value="">Todos os dias</option>
              <option value="Segunda">Segunda-feira</option>
              <option value="Terça">Terça-feira</option>
              <option value="Quarta">Quarta-feira</option>
              <option value="Quinta">Quinta-feira</option>
              <option value="Sexta">Sexta-feira</option>
              <option value="Sábado">Sábado</option>
              <option value="Domingo">Domingo</option>
            </select>
          </div>

          <div class="campo">
            <label class="campo__label" for="filtro-horario">Horário de saída</label>
            <input class="campo__input" type="time" id="filtro-horario">
          </div>

          <div class="campo">
            <label class="campo__label" for="filtro-vagas">Vagas disponíveis</label>
            <select class="campo__input" id="filtro-vagas">
              <option value="0">Qualquer quantidade</option>
              <option value="1">1 ou mais</option>
              <option value="2">2 ou mais</option>
              <option value="3">3 ou mais</option>
            </select>
          </div>

          <button class="botao botao--bloco" id="aplicar-filtros">
            Aplicar filtros
          </button>

          <button class="botao botao--secundario botao--bloco" id="limpar-filtros">
            Limpar filtros
          </button>
        </aside>

        <div class="resultados-conteudo">
          <div class="resultados-cabecalho">
            <h2 id="quantidade-resultados">Caronas encontradas</h2>
          </div>

          <div id="lista-resultados" class="lista">
          </div>
        </div>

      </div>
    </section>
  `);

  const lista = elemento.querySelector('#lista-resultados');
  const quantidade = elemento.querySelector('#quantidade-resultados');

  function atualizarResultados() {
    let ofertas = listarOfertas().filter(
      oferta => oferta.status === 'Ativa' &&
        calcularVagasLivres(oferta.id) > 0
    );

    const sentido = elemento.querySelector('#filtro-sentido').value;
    const regiao = elemento.querySelector('#filtro-regiao').value;
    const dia = elemento.querySelector('#filtro-dia').value;
    const horario = elemento.querySelector('#filtro-horario').value;
    const vagas = Number(elemento.querySelector('#filtro-vagas').value);

    if (sentido === 'ida') {
      ofertas = ofertas.filter(oferta =>
        oferta.sentido.toLowerCase().includes('fatec') &&
        !oferta.sentido.toLowerCase().startsWith('volta')
      );
    }

    if (sentido === 'volta') {
      ofertas = ofertas.filter(oferta =>
        oferta.sentido.toLowerCase().includes('volta')
      );
    }

    if (regiao) {
      ofertas = ofertas.filter(oferta => oferta.regiao === regiao);
    }

    if (dia) {
      ofertas = ofertas.filter(oferta =>
        oferta.dias.toLowerCase().includes(dia.toLowerCase())
      );
    }

    if (horario) {
      ofertas = ofertas.filter(oferta => oferta.horarios === horario);
    }

    if (vagas > 0) {
      ofertas = ofertas.filter(oferta =>
        calcularVagasLivres(oferta.id) >= vagas
      );
    }

    quantidade.textContent = `${ofertas.length} caronas encontradas`;

    lista.innerHTML = ofertas.length
      ? ofertas.map(oferta => {
          const motorista = buscarAluno(oferta.raMotorista);

          return `
            <article class="cartao resultado-card">
              <div class="resultado-card__topo">
                <span class="chip">${escaparHTML(oferta.sentido)}</span>
                <strong>${escaparHTML(oferta.horarios)}</strong>
              </div>

              <div class="resultado-rota">
                <p><strong>${escaparHTML(oferta.regiao)}</strong></p>
                <p>${escaparHTML(oferta.pontoEncontro)}</p>
                <p><strong>FATEC</strong></p>
              </div>

              <div class="resultado-card__rodape">
                <div>
                  <strong>${escaparHTML(motorista?.nome || 'Motorista')}</strong>
                  <p>${escaparHTML(oferta.dias)} · ${calcularVagasLivres(oferta.id)} vagas restantes</p>
                </div>
              </div>
            </article>
          `;
        }).join('')
      : '<p class="cartao">Nenhuma carona encontrada com esses filtros.</p>';
  }

  elemento.querySelector('#aplicar-filtros')
    .addEventListener('click', atualizarResultados);

  elemento.querySelector('#limpar-filtros')
    .addEventListener('click', () => {
      elemento.querySelectorAll('select, input').forEach(campo => {
        campo.value = '';
      });

      elemento.querySelector('#filtro-vagas').value = '0';

      atualizarResultados();
    });

  atualizarResultados();

  return elemento;
},

// =====================================
  // TELA MINHAS OFERTAS
  // =====================================
  ofertas() {
    const aluno = obterAlunoAtual();

    const ofertas = aluno
      ? listarOfertas().filter(
          oferta => oferta.raMotorista === aluno.ra
        )
      : [];

    const elemento = criarTela(`
      <section class="cartao">
        <h1>Minhas ofertas</h1>
        <p>Gerencie as caronas que você publicou.</p>

        <button
          type="button"
          class="botao"
          id="abrir-formulario-oferta"
        >
          Publicar carona
        </button>

        <div class="lista">
          ${ofertas.length
            ? ofertas.map(oferta => `
              <article class="cartao">
                <h3>${escaparHTML(oferta.sentido)}</h3>

                <p><strong>Região:</strong>
                  ${escaparHTML(oferta.regiao)}
                </p>

                <p><strong>Ponto de encontro:</strong>
                  ${escaparHTML(oferta.pontoEncontro)}
                </p>

                <p><strong>Dias:</strong>
                  ${escaparHTML(oferta.dias)}
                </p>

                <p><strong>Horários:</strong>
                  ${escaparHTML(oferta.horarios)}
                </p>

                <p><strong>Vagas disponíveis:</strong>
                  ${calcularVagasLivres(oferta.id)}
                </p>

                <p><strong>Combustível:</strong>
                  ${escaparHTML(oferta.combustivel)}
                </p>

                <span class="chip">
                  ${escaparHTML(oferta.status)}
                </span>
              </article>
            `).join('')
            : '<p>Você ainda não publicou nenhuma carona.</p>'
          }
        </div>
      </section>
    `);

    elemento.querySelector('#abrir-formulario-oferta')
      .addEventListener('click', () => {
        navegar('publicarOferta');
      });

    return elemento;
  },

<<<<<<< HEAD
  // =====================================
  // FORMULÁRIO DE PUBLICAÇÃO
  // =====================================
  publicarOferta() {
    const aluno = obterAlunoAtual();

    const elemento = criarTela(`
      <section class="cartao">
        <h1>Publicar carona</h1>
        <p>Preencha os dados para oferecer uma carona.</p>

        ${aluno ? `
          <p>Publicando como: <strong>${escaparHTML(aluno.nome)}</strong></p>

          <form id="formulario-oferta" class="formulario" novalidate>

            <!-- SENTIDO -->
            <div class="campo">
              <span class="campo__label">Sentido</span>

              <label for="sentido-ida">
                <input
                  type="radio"
                  id="sentido-ida"
                  name="sentido"
                  value="Ida para a FATEC"
                >
                Ida para a FATEC
              </label>

              <label for="sentido-volta">
                <input
                  type="radio"
                  id="sentido-volta"
                  name="sentido"
                  value="Volta da FATEC"
                >
                Volta da FATEC
              </label>

              <small class="mensagem-erro" id="erro-sentido"></small>
            </div>

            <!-- REGIÃO -->
            <div class="campo">
              <label class="campo__label" for="regiao">Região</label>

              <select class="campo__input" id="regiao" name="regiao">
                <option value="">Selecione uma região</option>
                <option value="Centro">Centro</option>
                <option value="Alvinópolis">Alvinópolis</option>
                <option value="Jardim Imperial">Jardim Imperial</option>
                <option value="Caetetuba">Caetetuba</option>
                <option value="Outro">Outro</option>
              </select>

              <small class="mensagem-erro" id="erro-regiao"></small>
            </div>

            <!-- PONTO DE ENCONTRO -->
            <div class="campo">
              <label class="campo__label" for="pontoEncontro">
                Ponto aproximado de encontro
              </label>

              <input
                class="campo__input"
                type="text"
                id="pontoEncontro"
                name="pontoEncontro"
                placeholder="Ex.: Praça da Matriz"
              >

              <small class="mensagem-erro" id="erro-pontoEncontro"></small>
            </div>

            <!-- DIAS DA SEMANA -->
            <div class="campo">
              <span class="campo__label">Dias da semana</span>

              ${[
                'Segunda-feira',
                'Terça-feira',
                'Quarta-feira',
                'Quinta-feira',
                'Sexta-feira',
                'Sábado',
                'Domingo'
              ].map((dia, indice) => `
                <label for="dia-${indice}">
                  <input
                    type="checkbox"
                    id="dia-${indice}"
                    name="dias"
                    value="${dia}"
                  >
                  ${dia}
                </label>
              `).join('')}

              <small class="mensagem-erro" id="erro-dias"></small>
            </div>

            <!-- HORÁRIO -->
            <div class="campo">
              <label class="campo__label" for="horarios">Horário</label>

              <select
                class="campo__input"
                id="horarios"
                name="horarios"
                disabled
              >
                <option value="">Escolha primeiro o sentido</option>
              </select>

              <small class="mensagem-erro" id="erro-horarios"></small>
            </div>

            <!-- VAGAS -->
            <div class="campo">
              <label class="campo__label" for="vagas">
                Quantidade de vagas
              </label>

              <input
                class="campo__input"
                type="number"
                id="vagas"
                name="vagas"
                min="1"
                step="1"
                placeholder="Ex.: 3"
              >

              <small class="mensagem-erro" id="erro-vagas"></small>
            </div>

            <!-- COMBUSTÍVEL -->
            <div class="campo">
              <label class="campo__label" for="combustivel">Combustível</label>

              <select
                class="campo__input"
                id="combustivel"
                name="combustivel"
              >
                <option value="">Selecione uma opção</option>
                <option value="Dividido entre passageiros">
                  Dividido entre passageiros
                </option>
                <option value="Gratuito">Gratuito</option>
              </select>

              <small class="mensagem-erro" id="erro-combustivel"></small>
            </div>

            <small class="mensagem-erro" id="erro-geral"></small>

            <button type="submit" class="botao">
              Publicar carona
            </button>

            <button
              type="button"
              class="botao botao--secundario"
              id="cancelar-publicacao"
            >
              Cancelar
            </button>

          </form>
        ` : `
          <p class="mensagem-erro">
            Nenhum aluno está em uso. Selecione um aluno antes de publicar uma carona.
          </p>
        `}
      </section>
    `);

    // Sem aluno selecionado, não permite continuar.
    if (!aluno) {
      return elemento;
    }

    const formulario = elemento.querySelector('#formulario-oferta');
    const campoHorario = formulario.elements.namedItem('horarios');

    // Horários disponíveis para cada sentido.
    // Estes valores são exemplos e devem seguir os horários definidos pelo grupo.
    const horariosPorSentido = {
      'Ida para a FATEC': ['17:30', '18:00', '18:30', '19:00'],
      'Volta da FATEC': ['22:00', '22:30', '23:00']
    };

    // Atualiza a lista de horários quando o sentido muda.
    formulario.querySelectorAll('input[name="sentido"]').forEach(radio => {
      radio.addEventListener('change', () => {
        const horarios = horariosPorSentido[radio.value] || [];

        campoHorario.innerHTML = `
          <option value="">Selecione um horário</option>
          ${horarios.map(horario => `
            <option value="${horario}">${horario}</option>
          `).join('')}
        `;

        campoHorario.disabled = false;
        limparErro(formulario, 'horarios');
      });
    });

    // Botão cancelar.
    formulario.querySelector('#cancelar-publicacao')
      .addEventListener('click', () => {
        navegar('ofertas');
      });

    // Captura o envio do formulário.
    formulario.addEventListener('submit', event => {
      event.preventDefault();

      // Recupera o sentido selecionado.
      const sentidoSelecionado = formulario.querySelector(
        'input[name="sentido"]:checked'
      );

      // Monta o objeto com os dados digitados.
      const dadosOferta = {
        sentido: sentidoSelecionado?.value || '',
        regiao: formulario.elements.namedItem('regiao').value,
        pontoEncontro: formulario.elements.namedItem('pontoEncontro').value.trim(),

        dias: Array.from(
          formulario.querySelectorAll('input[name="dias"]:checked')
        ).map(campo => campo.value).join(', '),

        horarios: campoHorario.value,
        vagas: Number(formulario.elements.namedItem('vagas').value),
        combustivel: formulario.elements.namedItem('combustivel').value
      };

      // Apaga mensagens de tentativas anteriores.
      limparTodosErros(formulario);

      // Executa as validações.
      const erros = validarOferta(dadosOferta);

      // Se houver erros, mostra cada mensagem e interrompe.
      if (erros.length > 0) {
        erros.forEach(erro => {
          mostrarErro(formulario, erro.campo, erro.mensagem);
        });

        return;
      }

      // Tenta salvar a oferta.
      try {
        adicionarOferta({
          ...dadosOferta,
          raMotorista: aluno.ra,
          status: 'Ativa'
        });

        alert('Carona publicada com sucesso!');

        // Volta para a lista de ofertas.
        navegar('ofertas');

      } catch (erro) {
        mostrarErro(formulario, 'geral', erro.message);
      }
    });

    return elemento;
  },

  // =====================================
  // TELA DE SOLICITAÇÕES
  // =====================================
=======
  // ==============================
  // SOLICITAÇÕES
  // ==============================

>>>>>>> ff7345d829a0c809c35cc739c3b8f44c555abf0b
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

<<<<<<< HEAD
  // =====================================
  // TELA MINHA CONTA
  // =====================================
=======
  // ==============================
  // MINHA CONTA
  // ==============================

>>>>>>> ff7345d829a0c809c35cc739c3b8f44c555abf0b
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

<<<<<<< HEAD
// =====================================
// VALIDAÇÃO DA OFERTA
// =====================================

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

  if (!dadosOferta.pontoEncontro) {
    erros.push({
      campo: 'pontoEncontro',
      mensagem: 'Informe o ponto aproximado de encontro.'
    });
  }

  if (!dadosOferta.dias) {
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

  if (!Number.isInteger(dadosOferta.vagas) || dadosOferta.vagas <= 0) {
    erros.push({
      campo: 'vagas',
      mensagem: 'A quantidade de vagas deve ser maior que zero.'
    });
  }

  return erros;
}

// =====================================
// FUNÇÕES DE MENSAGENS DE ERRO
// =====================================

// Mostra a mensagem no campo correspondente.
function mostrarErro(formulario, campo, mensagem) {
  const elemento = formulario.querySelector(`#erro-${campo}`);

  if (elemento) {
    elemento.textContent = mensagem;
  }
}

// Limpa a mensagem de um campo específico.
function limparErro(formulario, campo) {
  const elemento = formulario.querySelector(`#erro-${campo}`);

  if (elemento) {
    elemento.textContent = '';
  }
}

// Limpa todas as mensagens do formulário.
function limparTodosErros(formulario) {
  formulario.querySelectorAll('.mensagem-erro').forEach(elemento => {
    elemento.textContent = '';
  });
}

// =====================================
// FUNÇÕES AUXILIARES
// =====================================

// Cria um elemento HTML para a tela.
=======

// ==============================
// FUNÇÕES AUXILIARES
// ==============================

>>>>>>> ff7345d829a0c809c35cc739c3b8f44c555abf0b
function criarTela(conteudo) {
  const elemento = document.createElement('div');
  elemento.innerHTML = conteudo;
  return elemento;
}

// Evita que dados digitados sejam interpretados como HTML.
function escaparHTML(valor) {
  return String(valor ?? '').replace(/[&<>"']/g, caractere => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[caractere]);
}
