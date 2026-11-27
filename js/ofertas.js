const listaOfertas = document.getElementById('lista-ofertas');
const modalCancelar = document.getElementById('modal-cancelar-oferta');

const totalAtivas = document.getElementById('total-ativas');
const totalPendentes = document.getElementById('total-pendentes');
const totalOcupadas = document.getElementById('total-ocupadas');

const resumoCancelamento = document.getElementById('resumo-cancelamento');
const erroCancelamento = document.getElementById('erro-cancelamento');
const voltarCancelamento = document.getElementById('voltar-cancelamento');
const confirmarCancelamento = document.getElementById('confirmar-cancelamento');

let idCancelar = null;

// RF07: Carrega as ofertas do aluno atual
function inicializarOfertas() {
    const aluno = obterAlunoAtual();

    const ofertas = aluno
        ? listarOfertas().filter(o => String(o.raMotorista) === String(aluno.ra))
        : [];

    const solicitacoes = listarSolicitacoes();
    const ativas = ofertas.filter(o => o.status === 'Ativa');

    const solicitacoesAtivas = solicitacoes.filter(s =>
        ativas.some(o => String(o.id) === String(s.idOferta))
    );

    // Atualiza os indicadores
    totalAtivas.textContent = ativas.length;

    totalPendentes.textContent = solicitacoesAtivas.filter(
        s => s.status === 'Pendente'
    ).length;

    totalOcupadas.textContent = ativas.reduce((total, o) =>
        total + Math.max(0, Number(o.vagas) - calcularVagasLivres(o.id)), 0
    );

    // Renderiza as ofertas
    listaOfertas.innerHTML = ofertas.length
        ? ofertas.map(oferta => {
            const [origem, destino = ''] = oferta.sentido
                .split('→')
                .map(s => s.trim());

            const ida = destino.toLowerCase().includes('fatec');
            const ativa = oferta.status === 'Ativa';

            const livres = calcularVagasLivres(oferta.id);
            const ocupadas = Math.max(0, Number(oferta.vagas) - livres);

            const pendentes = solicitacoes.filter(s =>
                String(s.idOferta) === String(oferta.id) &&
                s.status === 'Pendente'
            ).length;

            const id = encodeURIComponent(oferta.id);

            return `
                <article class="ofertas-item">
                    <div class="ofertas-status">
                        <span class="chip">
                            ${ida ? '↗ Ida' : '↙ Volta'}
                        </span>

                        <span class="${ativa ? 'ofertas-ativa' : 'ofertas-cancelada'}">
                            ${escaparHTML(oferta.status)}
                        </span>
                    </div>

                    <div class="ofertas-corpo">
                        <div class="ofertas-trajeto">
                            <div class="ofertas-ponto">
                                ${escaparHTML(ida ? oferta.regiao : 'FATEC')}
                            </div>

                            <div class="ofertas-ponto">
                                ${escaparHTML(ida ? 'FATEC' : oferta.regiao)}
                            </div>
                        </div>

                        <div class="ofertas-info">
                            <h2>
                                ${escaparHTML(oferta.horarios)} ·
                                ${escaparHTML(oferta.dias)}
                            </h2>

                            <p>
                                ${ocupadas} de ${Number(oferta.vagas)}
                                vagas ocupadas · ${livres} restantes
                            </p>

                            <p>
                                ${escaparHTML(oferta.pontoEncontro)} ·
                                região ${escaparHTML(oferta.regiao)}
                            </p>
                        </div>
                    </div>

                    <div class="ofertas-acoes">
                        <a class="botao" href="solicitacoes.html?id=${id}">
                            ${pendentes && ativa
                                ? `Solicitações (${pendentes})`
                                : 'Ver solicitações'}
                        </a>

                        ${ativa ? `
                            <a class="botao botao--secundario"
                               href="editar-oferta.html?id=${id}">

                                <svg width="20" height="20"
                                     viewBox="0 0 24 24"
                                     fill="none"
                                     stroke="currentColor"
                                     stroke-width="2"
                                     stroke-linecap="round"
                                     stroke-linejoin="round"
                                     aria-hidden="true">

                                    <path d="m16 3 5 5-12 12-6 1 1-6Z"/>
                                    <path d="m13 6 5 5"/>
                                </svg>

                                Editar
                            </a>

                            <button class="ofertas-cancelar"
                                    type="button"
                                    data-cancelar="${escaparHTML(String(oferta.id))}">
                                Cancelar
                            </button>
                        ` : `
                            <span class="ofertas-cancelada">
                                Carona cancelada
                            </span>
                        `}
                    </div>
                </article>
            `;
        }).join('')
        : `
            <div class="ofertas-vazio">
                Você ainda não publicou nenhuma carona.
            </div>
        `;
}

// RF09: Abre o modal de cancelamento
listaOfertas.addEventListener('click', e => {
    const botao = e.target.closest('[data-cancelar]');

    if (!botao) return;

    const oferta = buscarOferta(botao.dataset.cancelar);
    const aluno = obterAlunoAtual();

    if (
        !oferta ||
        !aluno ||
        String(oferta.raMotorista) !== String(aluno.ra) ||
        oferta.status !== 'Ativa'
    ) {
        return;
    }

    idCancelar = oferta.id;

    resumoCancelamento.textContent =
        `${oferta.sentido} · ${oferta.horarios}`;

    erroCancelamento.textContent = '';

    modalCancelar.showModal();
});

// Fecha o modal sem cancelar a oferta
voltarCancelamento.addEventListener('click', () => {
    modalCancelar.close();
});

// Limpa os dados ao fechar o modal
modalCancelar.addEventListener('close', () => {
    idCancelar = null;
    erroCancelamento.textContent = '';
});

// RF09: Confirma o cancelamento
confirmarCancelamento.addEventListener('click', () => {
    try {
        if (idCancelar === null) return;

        const oferta = buscarOferta(idCancelar);
        const aluno = obterAlunoAtual();

        if (
            !oferta ||
            !aluno ||
            String(oferta.raMotorista) !== String(aluno.ra) ||
            oferta.status !== 'Ativa'
        ) {
            throw new Error('Oferta indisponível.');
        }

        cancelarOferta(idCancelar);

        modalCancelar.close();

        // Atualiza a listagem e os indicadores
        inicializarOfertas();

    } catch (erro) {
        erroCancelamento.textContent = erro.message;
    }
});

// Atualiza as ofertas ao abrir ou retornar para a página
window.addEventListener('pageshow', inicializarOfertas);