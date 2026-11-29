![Capa do FATEC Caronas](docs/capa.png)

<h1 align="center">FATEC Caronas</h1>

<p align="center">
  Caronas entre alunos da FATEC Atibaia, combinadas pela região e sem expor o endereço de ninguém.
</p>

<p align="center">
  <a href="https://faculdade-de-tecnologia-fatec.github.io/Fatec-Caronas/apresentacao.html"><strong>Ver a apresentação</strong></a> ·
  <a href="https://faculdade-de-tecnologia-fatec.github.io/Fatec-Caronas/">Abrir o sistema</a> ·
  <a href="https://www.figma.com/design/L8sKPacUnY6S7wmalv6fIg">Figma</a> ·
  <a href="https://trello.com/b/23HcjmbA">Trello</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/HTML5-b20000?style=flat-square&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/CSS3-b20000?style=flat-square&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/JavaScript-b20000?style=flat-square&logo=javascript&logoColor=white" alt="JavaScript">
  <img src="https://img.shields.io/badge/GitHub%20Pages-b20000?style=flat-square&logo=github&logoColor=white" alt="GitHub Pages">
  <img src="https://img.shields.io/badge/Figma-b20000?style=flat-square&logo=figma&logoColor=white" alt="Figma">
</p>

## Índice

- [Sobre o projeto](#sobre-o-projeto)
- [Telas](#telas)
- [Funcionalidades](#funcionalidades)
- [Regras de negócio](#regras-de-negócio)
- [Testar com os alunos de exemplo](#testar-com-os-alunos-de-exemplo)
- [Tecnologias](#tecnologias)
- [Como rodar](#como-rodar)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Links úteis](#links-úteis)
- [Grupo](#grupo)

## Sobre o projeto

Projeto Integrador do 1º semestre de Desenvolvimento de Software Multiplataforma (DSM) da FATEC Atibaia.

Muitos alunos fazem o mesmo caminho até a faculdade todos os dias, cada um no seu carro ou no ônibus. Faltava um jeito simples de encontrar quem vai pelo mesmo trajeto, no mesmo horário, sem trocar endereço com desconhecidos.

No FATEC Caronas:

1. O motorista publica a carona com sentido (ida, volta ou ida e volta), região, ponto de encontro aproximado, dias, horários e vagas.
2. O passageiro busca por região, dia e horário e abre o detalhe da carona.
3. Ele pede uma vaga **avulsa**, para uma data, ou **fixa**, para toda semana na ida e na volta.
4. O motorista aceita ou recusa. Só depois do aceite os dois veem o contato um do outro.

## Telas

<p align="center">
  <img src="docs/telas/03-inicio.png" width="49%" alt="Tela inicial com a busca de caronas">
  <img src="docs/telas/05-detalhe.png" width="49%" alt="Detalhe da carona com o pedido de vaga">
</p>
<p align="center">
  <img src="docs/telas/06-minhas-ofertas.png" width="49%" alt="Minhas ofertas do motorista">
  <img src="docs/telas/08-minhas-solicitacoes.png" width="49%" alt="Minhas solicitações com o contato liberado">
</p>

No celular:

<p align="center">
  <img src="docs/telas/m01-entrar.png" width="23%" alt="Entrar no celular">
  <img src="docs/telas/m02-inicio.png" width="23%" alt="Início no celular">
  <img src="docs/telas/m03-detalhe.png" width="23%" alt="Detalhe da carona no celular">
  <img src="docs/telas/m04-solicitacoes.png" width="23%" alt="Minhas solicitações no celular">
</p>

<details>
<summary>Mais telas</summary>
<br>

| Resultados da busca | Solicitações recebidas |
| --- | --- |
| ![Resultados da busca](docs/telas/04-resultados.png) | ![Solicitações recebidas](docs/telas/07-solicitacoes-recebidas.png) |

| Publicar carona | Página de apresentação |
| --- | --- |
| ![Publicar carona](docs/telas/09-publicar.png) | ![Página de apresentação](docs/telas/01-apresentacao.png) |

</details>

## Funcionalidades

**Passageiro**
- Busca de caronas por sentido, região, dia, horário e vagas
- Detalhe da carona com vagas restantes por data
- Pedido de vaga avulsa ou fixa
- Minhas solicitações, com filtro por status, cancelamento e contato do motorista depois do aceite

**Motorista**
- Publicar, editar e cancelar carona
- Minhas ofertas, com caronas ativas, pedidos pendentes e vagas ocupadas
- Solicitações recebidas, com aceitar e recusar

**Conta**
- Entrar com o RA e cadastrar aluno
- Ver, editar e excluir a própria conta

## Regras de negócio

| Regra | O que garante |
| --- | --- |
| RN06 | A carona tem só região e ponto de encontro aproximado. Endereço completo é recusado |
| RN09 | As vagas aceitas nunca passam do total, contadas por data |
| RN10 | Avulsa tem uma data. Fixa só existe em carona de ida e volta |
| RN11 | Ninguém pede vaga na própria carona |
| RN12 | Um pedido ativo por carona, e na avulsa por carona e data |
| RN13 | O contato só aparece depois do aceite |
| RN14 | Cancelar a carona cancela os pedidos dela |
| RN15 | Não dá para excluir a conta com carona ativa ou pedido em aberto |

## Testar com os alunos de exemplo

A [página de apresentação](https://faculdade-de-tecnologia-fatec.github.io/Fatec-Caronas/apresentacao.html) entra com um aluno em um clique, tem um roteiro passo a passo e um botão para restaurar os dados de exemplo.

Para entrar pela tela normal, use um destes RAs:

| RA | Aluno | Papel nos dados de exemplo |
| --- | --- | --- |
| 2026001 | Ana Silva | Motorista com um pedido para responder |
| 2026002 | Carlos Souza | Motorista e passageiro com pedido fixo pendente |
| 2026003 | Mariana Oliveira | Passageira com vaga confirmada |
| 2026004 | Pedro Santos | Bom para fazer um pedido do zero |
| 2026005 | Juliana Costa | Passageira com pedido recusado |

## Tecnologias

- HTML, CSS e JavaScript puro, sem framework e sem build
- `localStorage` do navegador no lugar de uma API, que o projeto ainda não tem
- GitHub Pages para publicar o site a partir da branch `main`
- Figma para as telas de desktop e celular
- Trello para organizar as tarefas do grupo

## Como rodar

Não precisa instalar nada.

1. Clone o repositório
   ```sh
   git clone https://github.com/Faculdade-de-tecnologia-Fatec/Fatec-Caronas.git
   ```
2. Abra a pasta no VS Code
   ```sh
   cd Fatec-Caronas
   code .
   ```
3. Clique com o botão direito no `index.html` e escolha **Open with Live Server**

## Estrutura de pastas

```
Fatec-Caronas/
├── index.html            tela de entrar
├── apresentacao.html     página de apoio para a apresentação
├── pages/                demais telas do sistema
├── components/           cabeçalho, rodapé e modal usados em todas as telas
├── css/                  estilo geral e um arquivo por tela
├── docs/                 capa e capturas de tela deste README
└── js/
    ├── dados.js          dados de exemplo e atualização de dados antigos
    ├── servicos/         leitura e gravação dos dados (aluno, oferta, solicitação, sessão)
    ├── utils/            funções usadas por mais de uma tela (validação, formatação, modal)
    └── *.js              um arquivo por tela, cuidando só da página
```

As regras de negócio ficam nos serviços. Quando o projeto ganhar uma API, só essa pasta precisa mudar.

## Links úteis

- [Página de apresentação](https://faculdade-de-tecnologia-fatec.github.io/Fatec-Caronas/apresentacao.html)
- [Sistema publicado](https://faculdade-de-tecnologia-fatec.github.io/Fatec-Caronas/)
- [Telas no Figma](https://www.figma.com/design/L8sKPacUnY6S7wmalv6fIg)
- [Quadro no Trello](https://trello.com/b/23HcjmbA)

## Grupo

<table>
  <tr>
    <td align="center"><a href="https://github.com/dev-anderson-rodrigues"><img src="https://github.com/dev-anderson-rodrigues.png" width="96" alt="Anderson Rodrigues"><br><sub><b>Anderson Rodrigues</b></sub></a></td>
    <td align="center"><a href="https://github.com/Jo-cre"><img src="https://github.com/Jo-cre.png" width="96" alt="João Pedro"><br><sub><b>João Pedro</b></sub></a></td>
    <td align="center"><a href="https://github.com/DevDonov4n"><img src="https://github.com/DevDonov4n.png" width="96" alt="Donovan Bueno"><br><sub><b>Donovan Bueno</b></sub></a></td>
  </tr>
</table>
