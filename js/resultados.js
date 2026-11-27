function inicializarResultados() {
  const lista = document.getElementById('lista-resultados');
  const quantidade = document.getElementById('quantidade-resultados');
  const botaoAplicar = document.getElementById('aplicar-filtros');
  const botaoLimpar = document.getElementById('limpar-filtros');

  if (!lista) {
    return;
  }

  function atualizarResultados() {
    let ofertas = listarOfertas().filter(
      oferta => oferta.status === 'Ativa' && calcularVagasLivres(oferta.id) > 0
    );

    const sentido = document.getElementById('filtro-sentido').value;
    const regiao = document.getElementById('filtro-regiao').value;
    const dia = document.getElementById('filtro-dia').value;
    const horario = document.getElementById('filtro-horario').value;
    const vagas = Number(document.getElementById('filtro-vagas').value);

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
              <div class="resultado-card_topo">
                <span class="chip">${escaparHTML(oferta.sentido)}</span>
                <strong>${escaparHTML(oferta.horarios)}</strong>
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
