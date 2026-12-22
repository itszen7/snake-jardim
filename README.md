<div align="center">

# Snake no jardim

O clássico jogo da cobra, num jardim cheio de sol.<br>
Para uma pessoa, ou duas no mesmo teclado.

<img src="docs/screenshots/jogo.png" width="720" alt="Cobra azul no jardim depois de comer uma maçã, com pedregulhos à volta">

</div>

## Jogar

Não há nada para instalar. Descarrega o projeto em **Code > Download ZIP**, extrai e abre o `index.html` no browser.

Funciona sem internet. Só as letras vêm do Google Fonts e, sem ligação, são trocadas pelas do sistema.

## Controlos

| Ação | 1 jogador | 2 jogadores |
| --- | --- | --- |
| Mover | Setas ou WASD | Setas (azul) e WASD (laranja) |
| Mover no ecrã tátil | Deslizar o dedo | Metade direita: azul. Metade esquerda: laranja |
| Pausa | Espaço ou P | Espaço ou P |
| Ligar e desligar o som | M | M |

Os botões por baixo do tabuleiro tratam do som, dos efeitos, da pausa e de recomeçar.

## Regras

- Cada maçã vale **1 ponto** e faz a cobra crescer.
- A cada **5 pontos** sobe o nível, e a cobra anda mais depressa.
- A partir dos **10 pontos** caem pedregulhos: 4 de início e mais 2 por nível, até 20. Um quadrado vermelho avisa onde vão cair, e só magoam depois de aterrar.
- Bater na parede, num pedregulho ou numa cobra acaba o jogo.

<div align="center">
<img src="docs/screenshots/nivel.png" width="600" alt="Chuva de pétalas e aviso Mais rápido ao subir de nível, com dois pedregulhos a cair">
</div>

## Dois jogadores

As duas cobras partilham o tabuleiro e a maçã. Ganha quem sobreviver. Se baterem as duas no mesmo instante, é empate. A velocidade e os pedregulhos contam a soma dos pontos, e as vitórias acumulam de ronda para ronda.

<div align="center">
<img src="docs/screenshots/dois-jogadores.png" width="600" alt="Cobra azul e cobra laranja a disputar a mesma maçã">
</div>

## Funcionalidades

- **Cobras com vida:** os olhos seguem a maçã, a boca abre ao chegar perto e vê-se cada maçã a descer pelo corpo.
- **Efeitos:** salpicos de sumo ao comer, pó quando um pedregulho aterra, pétalas ao subir de nível e confetes ao perder.
- **Som feito em código**, com a Web Audio API. O tom sobe a cada maçã apanhada de seguida.
- **Recorde guardado** no browser, no modo de 1 jogador.
- **Pausa automática** quando se muda de janela.
- **Menos movimento:** o ecrã não treme se o sistema pedir menos animações, e os efeitos podem ser desligados.
- **Computador e telemóvel:** o tabuleiro ajusta-se ao ecrã.

<div align="center">
<img src="docs/screenshots/fim.png" height="420" alt="Cobra a desfazer-se em confetes no fim do jogo">
<img src="docs/screenshots/telemovel.png" height="420" alt="O jogo num ecrã de telemóvel">
</div>

## Estrutura do projeto

HTML, CSS e JavaScript simples, sem dependências nem passo de compilação. Todos os gráficos são desenhados em `<canvas>`.

```text
snake-jardim/
├── index.html          Página e ordem de carregamento dos scripts
├── css/
│   └── style.css       Cores, painel, moldura e botões
├── js/
│   ├── config.js       Afinação: velocidade, níveis e pedregulhos
│   ├── state.js        Estado partilhado e dados guardados no browser
│   ├── audio.js        Sons
│   ├── game.js         Regras, pontuação e colisões
│   ├── render.js       Relva, cobras, maçãs, pedregulhos e efeitos
│   ├── controls.js     Teclado, toque e botões
│   └── main.js         Ciclo principal e arranque
└── docs/
    └── screenshots/    Imagens deste README
```

Os scripts são clássicos, e não módulos, para o jogo abrir com duplo clique. Por isso a ordem no `index.html` importa.

## Afinar o jogo

Os números que mudam a dificuldade estão em [`js/config.js`](js/config.js):

| Constante | Valor | O que faz |
| --- | --- | --- |
| `N` | 20 | Casas por lado do tabuleiro |
| `LEVEL` | 5 | Pontos para subir de nível |
| `ROCKS_AT` | 10 | Pontos a partir dos quais caem pedregulhos |
| `ROCKS_FIRST`, `ROCKS_MORE`, `ROCKS_MAX` | 4, 2, 20 | Quantos caem primeiro, por nível e no máximo |
| `WARN` | 12 | Passos de aviso antes de um pedregulho aterrar |
| `SLOW`, `FASTER`, `FASTEST` | 140, 11, 62 | Milissegundos por casa: início, redução por nível e limite |
