# FATEC Caronas

Caronas entre alunos da FATEC Atibaia, combinadas pela região e sem expor o endereço de ninguém.

Projeto Integrador do 1º semestre de Desenvolvimento de Software Multiplataforma (DSM).

**[Abrir a página de apresentação](https://faculdade-de-tecnologia-fatec.github.io/Fatec-Caronas/apresentacao.html)** · [Abrir o sistema](https://faculdade-de-tecnologia-fatec.github.io/Fatec-Caronas/) · [Telas no Figma](https://www.figma.com/design/L8sKPacUnY6S7wmalv6fIg) · [Quadro no Trello](https://trello.com/b/23HcjmbA)

## O problema

Muitos alunos fazem o mesmo caminho até a faculdade todos os dias, cada um no seu carro ou no ônibus. Faltava um jeito simples de encontrar quem vai pelo mesmo trajeto, no mesmo horário, sem precisar trocar endereço com desconhecidos.

## Como funciona

1. O motorista publica a carona com sentido (ida, volta ou ida e volta), região, ponto de encontro aproximado, dias, horários e vagas.
2. O passageiro busca por região, dia e horário e abre o detalhe da carona.
3. Ele pede uma vaga **avulsa**, para uma data, ou **fixa**, para toda semana na ida e na volta.
4. O motorista aceita ou recusa. Só depois do aceite os dois veem o contato um do outro.

## Funcionalidades

**Passageiro**
- Busca de caronas por sentido, região, dia, horário e vagas
- Detalhe da carona com vagas restantes por data
- Pedido de vaga avulsa ou fixa
- Minhas solicitações, com filtro por status, cancelamento e contato do motorista após o aceite

**Motorista**
- Publicar, editar e cancelar carona
- Minhas ofertas, com totais de caronas ativas, pedidos pendentes e vagas ocupadas
- Solicitações recebidas, com aceitar e recusar

**Conta**
- Entrar com o RA, cadastrar aluno, ver, editar e excluir a própria conta

## Regras de negócio

| Regra | O que garante |
| --- | --- |
| RN06 | A oferta tem só região e ponto de encontro aproximado. Endereço completo é recusado |
| RN09 | Vagas aceitas nunca passam do total, contadas por data |
| RN10 | Avulsa tem uma data. Fixa só existe em carona de ida e volta |
| RN11 | Ninguém pede vaga na própria carona |
| RN12 | Um pedido ativo por carona, e na avulsa por carona e data |
| RN13 | O contato só aparece depois do aceite |
| RN14 | Cancelar a carona cancela os pedidos dela |
| RN15 | Não dá para excluir a conta com carona ativa ou pedido em aberto |

## Testar na apresentação

A [página de apresentação](https://faculdade-de-tecnologia-fatec.github.io/Fatec-Caronas/apresentacao.html) tem alunos de exemplo para entrar com um clique, um roteiro passo a passo e um botão para restaurar os dados de exemplo.

Para entrar pela tela normal, use um destes RAs:

| RA | Aluno | Papel nos dados de exemplo |
| --- | --- | --- |
| 2026001 | Ana Silva | Motorista com um pedido para responder |
| 2026002 | Carlos Souza | Motorista e passageiro com pedido fixo pendente |
| 2026003 | Mariana Oliveira | Passageira com vaga confirmada |
| 2026004 | Pedro Santos | Bom para fazer um pedido do zero |
| 2026005 | Juliana Costa | Passageira com pedido recusado |

## Tecnologias

HTML, CSS e JavaScript puro, sem framework e sem build. Os dados ficam no `localStorage` do navegador, no lugar de uma API que o projeto ainda não tem. O site é publicado pelo GitHub Pages a partir da branch `main`.

## Organização do código

```
index.html            tela de entrar
apresentacao.html     página de apoio para a apresentação
pages/                demais telas do sistema
components/           cabeçalho, rodapé e modal, carregados em todas as telas
css/                  estilo geral e um arquivo por tela
js/
  dados.js            dados de exemplo e atualização de dados antigos
  servicos/           leitura e gravação dos dados (aluno, oferta, solicitação, sessão)
  utils/              funções usadas por mais de uma tela (validação, formatação, modal)
  *.js                um arquivo por tela, cuidando só da página
```

As regras de negócio ficam nos serviços. Assim, quando o projeto ganhar uma API, só essa pasta muda.

## Rodar no computador

Não precisa instalar nada.

1. Clone o repositório.
2. Abra a pasta no VS Code.
3. Clique com o botão direito no `index.html` e escolha **Open with Live Server**.

## Grupo

- Anderson Rodrigues
- João Pedro
- Donovan Bueno
