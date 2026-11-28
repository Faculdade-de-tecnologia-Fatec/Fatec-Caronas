function obterSentidoFormulario(formulario) {
  return formulario.querySelector('input[name="sentido"]:checked')?.value || '';
}

function obterDiasFormulario(formulario) {
  return [...formulario.querySelectorAll('input[name="dias"]:checked')]
    .map(campo => campo.value);
}

function lerFormularioOferta(formulario) {
  return {
    sentido: obterSentidoFormulario(formulario),
    regiao: formulario.elements.namedItem('regiao').value,
    pontoEncontro: formulario.elements.namedItem('pontoEncontro').value.trim(),
    dias: obterDiasFormulario(formulario).join(', '),
    horarioIda: formulario.elements.namedItem('horarioIda').value,
    horarioVolta: formulario.elements.namedItem('horarioVolta').value,
    vagas: Number(formulario.elements.namedItem('vagas').value),
    combustivel: formulario.elements.namedItem('combustivel').value
  };
}

function selecionarOpcaoFormulario(select, valor) {
  if (!valor) return;

  const existe = [...select.options].some(opcao => opcao.value === valor);

  if (!existe) {
    select.appendChild(new Option(valor, valor));
  }

  select.value = valor;
}

function preencherFormularioOferta(formulario, oferta) {
  formulario.querySelectorAll('input[name="sentido"]').forEach(opcao => {
    opcao.checked = opcao.value === oferta.sentido;
  });

  selecionarOpcaoFormulario(formulario.elements.namedItem('regiao'), oferta.regiao);
  selecionarOpcaoFormulario(formulario.elements.namedItem('combustivel'), oferta.combustivel);

  formulario.elements.namedItem('pontoEncontro').value = oferta.pontoEncontro || '';
  formulario.elements.namedItem('horarioIda').value = oferta.horarioIda || '';
  formulario.elements.namedItem('horarioVolta').value = oferta.horarioVolta || '';
  formulario.elements.namedItem('vagas').value = oferta.vagas;

  formulario.querySelectorAll('input[name="dias"]').forEach(dia => {
    dia.checked = ofertaNoDia(oferta, dia.value);
  });

  atualizarFormularioOferta(formulario);
}

function resumirDias(formulario) {
  const marcados = [...formulario.querySelectorAll('input[name="dias"]:checked')];
  const valores = marcados.map(campo => campo.value).join(', ');

  if (valores === 'Segunda, Terça, Quarta, Quinta, Sexta') {
    return 'Seg a sex';
  }

  return marcados
    .map(campo => campo.closest('label')?.textContent.trim() || campo.value)
    .join(', ');
}

function atualizarFormularioOferta(formulario) {
  const dadosOferta = lerFormularioOferta(formulario);
  const sentido = dadosOferta.sentido;
  const volta = sentido === 'Volta';

  document.getElementById('campo-horario-ida').hidden = !temIda(dadosOferta) && sentido !== '';
  document.getElementById('campo-horario-volta').hidden = !temVolta(dadosOferta);
  document.getElementById('rotulo-regiao').textContent = volta ? 'Destino · região' : 'Origem · região';
  document.getElementById('rotulo-campus').textContent = volta ? 'Origem' : 'Destino';

  const regiao = dadosOferta.regiao || 'Sua região';
  const pontoEncontro = dadosOferta.pontoEncontro || 'Encontro em local público';

  document.getElementById('resumo-origem').textContent = volta ? 'FATEC' : regiao;
  document.getElementById('resumo-origem-descricao').textContent = volta ? 'Entrada principal do campus' : pontoEncontro;
  document.getElementById('resumo-destino').textContent = volta ? regiao : 'FATEC';
  document.getElementById('resumo-destino-descricao').textContent = volta ? pontoEncontro : 'Entrada principal do campus';

  const horarios = [];

  if (temIda(dadosOferta) && dadosOferta.horarioIda) horarios.push(`ida ${dadosOferta.horarioIda}`);
  if (temVolta(dadosOferta) && dadosOferta.horarioVolta) horarios.push(`volta ${dadosOferta.horarioVolta}`);

  const resumoHorario = [resumirDias(formulario), ...horarios].filter(Boolean).join(' · ');

  document.getElementById('resumo-horario').textContent = resumoHorario || 'Dia · horário';

  const vagas = dadosOferta.vagas;
  const trecho = sentido === 'Ida e volta'
    ? 'para compartilhar a ida e a volta da faculdade'
    : volta
      ? 'para compartilhar a volta da faculdade'
      : 'para compartilhar a ida para a faculdade';

  document.getElementById('resumo-vagas').textContent = vagas > 0
    ? `${vagas} ${vagas === 1 ? 'vaga' : 'vagas'} ${trecho}.`
    : 'Quantidade de vagas disponíveis.';
}

function iniciarFormularioOferta(formulario) {
  formulario.addEventListener('input', () => atualizarFormularioOferta(formulario));
  formulario.addEventListener('change', () => atualizarFormularioOferta(formulario));
  atualizarFormularioOferta(formulario);
}
