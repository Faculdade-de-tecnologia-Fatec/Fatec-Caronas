// RF11: Carrega as regiões cadastradas no seletor da página inicial.
const homeRegiao = document.getElementById('home-regiao');
if (typeof dados !== 'undefined' && Array.isArray(dados.ofertas)) {
  const regioes = [...new Set(dados.ofertas.map(oferta => oferta.regiao).filter(Boolean))].sort();
  regioes.forEach(regiao => {
    const option = document.createElement('option');
    option.value = regiao;
    option.textContent = regiao;
    homeRegiao.appendChild(option);
  });
}
// RF11: O formulário envia sentido, região, dia e horário para pesquisa.html.
// Os filtros são processados na própria página de pesquisa.
