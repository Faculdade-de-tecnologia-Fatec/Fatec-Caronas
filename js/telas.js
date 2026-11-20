
const telas = {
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

  alunos() {
    const alunos = listarAlunos();

    return criarTela(`
      <section class="cartao">
        <h1>Alunos cadastrados</h1>
        <p>Consulte os alunos registrados no sistema.</p>

        <div class="lista">
          ${alunos.length
            ? alunos.map(aluno => `
              <article class="cartao">
                <h3>${escaparHTML(aluno.nome)}</h3>
                <p><strong>RA:</strong> ${escaparHTML(aluno.ra)}</p>
                <p><strong>Curso:</strong> ${escaparHTML(aluno.curso)}</p>
                <p><strong>Semestre:</strong> ${escaparHTML(aluno.semestre)}</p>
                <p><strong>Contato:</strong> ${escaparHTML(aluno.contato)}</p>
              </article>
            `).join('')
            : '<p>Nenhum aluno cadastrado.</p>'
          }
        </div>
      </section>
    `);
  },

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
