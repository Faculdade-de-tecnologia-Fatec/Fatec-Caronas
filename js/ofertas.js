function inicializarOfertas() {
  const listaOfertas = document.getElementById('lista-ofertas');

  if (!listaOfertas) {
    return;
  }

  const aluno = obterAlunoAtual();
  const ofertas = aluno
    ? listarOfertas().filter(oferta => oferta.raMotorista === aluno.ra)
    : [];

  listaOfertas.innerHTML = ofertas.length
    ? ofertas.map(oferta => `
        <article class="cartao">
          <h3>${escaparHTML(oferta.sentido)}</h3>
          <p><strong>Região:</strong> ${escaparHTML(oferta.regiao)}</p>
          <p><strong>Ponto de encontro:</strong> ${escaparHTML(oferta.pontoEncontro)}</p>
          <p><strong>Dias:</strong> ${escaparHTML(oferta.dias)}</p>
          <p><strong>Horários:</strong> ${escaparHTML(oferta.horarios)}</p>
          <p><strong>Vagas disponíveis:</strong> ${calcularVagasLivres(oferta.id)}</p>
          <p><strong>Combustível:</strong> ${escaparHTML(oferta.combustivel)}</p>
          <span class="chip">${escaparHTML(oferta.status)}</span>
        </article>
      `).join('')
    : '<p>Você ainda não publicou nenhuma carona.</p>';
}

inicializarOfertas();
