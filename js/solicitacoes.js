function inicializarSolicitacoes() {
  const listaSolicitacoes = document.getElementById('lista-solicitacoes');

  if (!listaSolicitacoes) {
    return;
  }

  const solicitacoes = listarSolicitacoes();

  listaSolicitacoes.innerHTML = solicitacoes.length
    ? solicitacoes.map(solicitacao => {
        const aluno = buscarAluno(solicitacao.raPassageiro);
        const oferta = buscarOferta(solicitacao.idOferta);

        return `
          <article class="cartao">
            <h3>Solicitação #${escaparHTML(solicitacao.id)}</h3>
            <p><strong>Passageiro:</strong> ${escaparHTML(aluno?.nome || solicitacao.raPassageiro)}</p>
            <p><strong>Oferta:</strong> ${escaparHTML(oferta ? descreverOferta(oferta) : 'Oferta não encontrada')}</p>
            <p><strong>Tipo:</strong> ${escaparHTML(solicitacao.tipo)}</p>
            <p><strong>Data:</strong> ${escaparHTML(solicitacao.data)}</p>
            <span class="chip">${escaparHTML(solicitacao.status)}</span>
          </article>
        `;
      }).join('')
    : '<p>Nenhuma solicitação cadastrada.</p>';
}

inicializarSolicitacoes();
