const homeRegiao = document.getElementById('home-regiao');
if (homeRegiao) {
  const regioes = [...new Set(listarOfertas().map(oferta => oferta.regiao).filter(Boolean))].sort();
  regioes.forEach(regiao => {
    const option = document.createElement('option');
    option.value = regiao;
    option.textContent = regiao;
    homeRegiao.appendChild(option);
  });
}
