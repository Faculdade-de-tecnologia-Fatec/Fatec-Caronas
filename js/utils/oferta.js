const SENTIDOS_OFERTA = ['Ida', 'Volta', 'Ida e volta'];

function temIda(oferta) {
  return oferta.sentido === 'Ida' || oferta.sentido === 'Ida e volta';
}

function temVolta(oferta) {
  return oferta.sentido === 'Volta' || oferta.sentido === 'Ida e volta';
}

function horarioValido(horario) {
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(String(horario || ''));
}

const PADROES_ENDERECO = [
  /\bn[º°]\s*\d/i,
  /\bn[uú]mero\s*\d/i,
  /\b(apto|apartamento|ap\.)\s*\d/i,
  /\bcasa\s*\d/i,
  /\bbloco\s+[a-z0-9]\b/i,
  /\b\d{5}-?\d{3}\b/,
  /^\s*(rua|r\.|avenida|av\.?|travessa|alameda|estrada)\s[^,]*,\s*\d/i
];

function pareceEnderecoCompleto(texto) {
  return PADROES_ENDERECO.some(padrao => padrao.test(String(texto || '')));
}

function voltaDepoisDaIda(horarioIda, horarioVolta) {
  if (horarioVolta > horarioIda) return true;

  return horarioVolta < '05:00' && horarioIda >= '12:00';
}

function atendeSentido(oferta, sentidoBuscado) {
  if (!sentidoBuscado) return true;
  if (sentidoBuscado === 'Ida') return temIda(oferta);
  if (sentidoBuscado === 'Volta') return temVolta(oferta);

  return oferta.sentido === sentidoBuscado;
}

function normalizarDia(texto) {
  return String(texto || '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/-feira/g, '');
}

function ofertaNoDia(oferta, dia) {
  if (!dia) return true;

  const pesquisa = normalizarDia(dia);
  const diasOferta = oferta.dias;

  if (Array.isArray(diasOferta)) {
    return diasOferta.map(normalizarDia).includes(pesquisa);
  }

  const dias = normalizarDia(diasOferta);

  if (dias === 'todos os dias') {
    return true;
  }

  if (dias === 'segunda a sexta') {
    return ['segunda', 'terca', 'quarta', 'quinta', 'sexta'].includes(pesquisa);
  }

  return dias
    .split(/[,;]|\s+e\s+/)
    .map(normalizarDia)
    .includes(pesquisa);
}

function obterSentido(oferta) {
  const rotulos = {
    'Ida': '↗ Ida',
    'Volta': '↙ Volta',
    'Ida e volta': '↕ Ida e volta'
  };

  return rotulos[oferta.sentido] || null;
}

function obterTrajeto(oferta, sentidoBuscado) {
  const volta = oferta.sentido === 'Volta' ||
    (oferta.sentido === 'Ida e volta' && sentidoBuscado === 'Volta');

  if (volta) {
    return { origem: 'FATEC', destino: oferta.regiao };
  }

  return { origem: oferta.regiao, destino: 'FATEC' };
}

function obterHorario(oferta, sentidoBuscado) {
  if (sentidoBuscado === 'Ida' && temIda(oferta)) return oferta.horarioIda;
  if (sentidoBuscado === 'Volta' && temVolta(oferta)) return oferta.horarioVolta;

  return [oferta.horarioIda, oferta.horarioVolta].filter(Boolean).join(' · ');
}

function descreverHorarios(oferta) {
  const partes = [];

  if (temIda(oferta)) partes.push(`ida ${oferta.horarioIda}`);
  if (temVolta(oferta)) partes.push(`volta ${oferta.horarioVolta}`);

  return partes.join(' · ');
}

function formatarDataCurta(data) {
  const meses = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const [ano, mes, dia] = String(data || '').split('-').map(Number);

  if (!ano || !mes || !dia) return '';

  return `${String(dia).padStart(2, '0')} ${meses[mes - 1]}`;
}

function nomeDoDiaDaSemana(data) {
  const dias = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  const [ano, mes, dia] = String(data || '').split('-').map(Number);

  return dias[new Date(ano, mes - 1, dia).getDay()];
}

function formatarDataComDia(data) {
  const [ano, mes, dia] = String(data || '').split('-');

  return `${dia}/${mes}/${ano} · ${nomeDoDiaDaSemana(data)}`;
}

function proximasDatasDaOferta(oferta, quantidade, ignorar = []) {
  const datas = [];
  const dia = new Date();

  for (let tentativas = 0; datas.length < quantidade && tentativas < 120; tentativas++) {
    const data = [dia.getFullYear(), String(dia.getMonth() + 1).padStart(2, '0'), String(dia.getDate()).padStart(2, '0')].join('-');

    if (ofertaNoDia(oferta, nomeDoDiaDaSemana(data)) && !ignorar.includes(data)) {
      datas.push(data);
    }

    dia.setDate(dia.getDate() + 1);
  }

  return datas;
}

function descreverOferta(oferta) {
  const { origem, destino } = obterTrajeto(oferta);

  return `${origem} → ${destino} · ${descreverHorarios(oferta)}`;
}
