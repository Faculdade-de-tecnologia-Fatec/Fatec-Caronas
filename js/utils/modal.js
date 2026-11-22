const urlModal = new URL('../../components/modal.html', document.currentScript.src);
const modeloModal = fetch(urlModal, { cache: 'no-store' })
  .then(resposta => resposta.text())
  .then(html => {
    const conteudo = document.createElement('div');
    conteudo.innerHTML = html;
    return conteudo.querySelector('#modal-template');
  });

async function mostrarModal(opcoes) {
  const {
    titulo,
    mensagem,
    resumo = '',
    confirmarTexto = 'Confirmar',
    cancelarTexto = 'Cancelar',
    tipo = 'padrao',
    mostrarCancelar = true
  } = opcoes;
  const modelo = await modeloModal;
  const modal = modelo.content.cloneNode(true);
  const sobreposicao = modal.querySelector('.modal');
  const elementoAtivo = document.activeElement;
  const encerrar = confirmado => {
    document.removeEventListener('keydown', aoPressionarTecla);
    sobreposicao.remove();
    elementoAtivo?.focus?.();
    resolver(confirmado);
  };
  let resolver;

  modal.querySelector('.modal_titulo').textContent = titulo;
  modal.querySelector('.modal_texto').textContent = mensagem;
  const resumoElemento = modal.querySelector('.modal_resumo');
  resumoElemento.textContent = resumo;
  resumoElemento.hidden = !resumo;

  const confirmar = modal.querySelector('.modal_botao--confirmar');
  confirmar.textContent = confirmarTexto;
  confirmar.classList.toggle('modal_botao--perigo', tipo === 'perigo');
  confirmar.addEventListener('click', () => encerrar(true));
  modal.querySelector('.modal_fechar').addEventListener('click', () => encerrar(false));

  const cancelar = modal.querySelector('.modal_botao--voltar');
  cancelar.textContent = cancelarTexto;
  cancelar.hidden = !mostrarCancelar;
  cancelar.addEventListener('click', () => encerrar(false));
  sobreposicao.addEventListener('click', evento => {
    if (evento.target === sobreposicao) encerrar(false);
  });

  function aoPressionarTecla(evento) {
    if (evento.key === 'Escape') encerrar(false);
  }

  document.body.append(modal);
  document.addEventListener('keydown', aoPressionarTecla);
  confirmar.focus();
  return new Promise(resolve => { resolver = resolve; });
}
