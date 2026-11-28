function inicializarResultados() {
  const lista = document.getElementById('lista-resultados');
  const quantidade = document.getElementById('quantidade-resultados');
  const botaoAplicar = document.getElementById('aplicar-filtros');
  const botaoLimpar = document.getElementById('limpar-filtros');

  if (!lista) {
    return;
  }

  function atualizarResultados() {
    const sentidos = { ida: 'Ida', volta: 'Volta' };

    const ofertas = buscarCaronas({
      sentido: sentidos[document.getElementById('filtro-sentido').value] || '',
      regiao: document.getElementById('filtro-regiao').value,
      dia: document.getElementById('filtro-dia').value,
      horario: document.getElementById('filtro-horario').value,
      vagas: Number(document.getElementById('filtro-vagas').value)
    });

    quantidade.textContent = `${ofertas.length} caronas encontradas`;

    lista.innerHTML = ofertas.length
      ? ofertas.map(oferta => {
          const motorista = buscarAluno(oferta.raMotorista);

          return `
            <article class="cartao resultado-card">
              <div class="resultado-card_topo">
                <span class="chip">${escaparHTML(obterSentido(oferta))}</span>
                <strong>${escaparHTML(obterHorario(oferta))}</strong>
              </div>

              <div class="resultado-rota">
                <p><strong>${escaparHTML(oferta.regiao)}</strong></p>
                <p>${escaparHTML(oferta.pontoEncontro)}</p>
                <p><strong>FATEC</strong></p>
              </div>

              <div class="resultado-card_rodape">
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

  botaoAplicar.addEventListener('click', atualizarResultados);

  botaoLimpar.addEventListener('click', () => {
    document.querySelectorAll('.filtros-card select, .filtros-card input').forEach(campo => {
      campo.value = '';
    });

    document.getElementById('filtro-vagas').value = '0';
    atualizarResultados();
  });

  atualizarResultados();
}

inicializarResultados();
