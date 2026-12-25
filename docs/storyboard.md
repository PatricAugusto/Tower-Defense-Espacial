# Firewall: storyboard e plano de campanha

Status: Ato I jogável. Atos II e III planejados. Melhorias compradas com luas: feitas. Ainda não feitos do plano geral: níveis visíveis das torres e números de dano.

## A história em uma frase

Kiro, um ronin remendado que não lembra quem o construiu, sobe os cabos até a lua para descobrir quem está enviando as pragas, e descobre que foi a mesma pessoa.

**O gancho:** os cabos vermelhos das pragas são iguais aos que amarram o chapéu de Kiro. O jogador vê isso desde a fase 1 e só entende no fim.

**Personagens**
- **Kiro:** o ronin. Fala pouco.
- **Lume:** um pequeno drone-lanterna que narra, ensina e faz o humor.
- **A Tecelã:** quem costura os cabos. Aparece primeiro como voz, depois como silhueta contra a lua.

## Ato I: O Pântano de Sucata (verde, a paleta atual)

| Fase | Nome | Cena antes da fase | Novidade no jogo |
|---|---|---|---|
| 1 | O despertar | Kiro liga no meio da sucata. O primeiro olho vermelho acende no escuro. | Torre **Kasa** (a atual) e o labirinto |
| 2 | Lanterna perdida | Kiro solta Lume de um emaranhado de cabos. | Praga **Vespa**, rápida. Torre **Teia**, que deixa lento |
| 3 | A primeira costura | Uma carcaça enorme se levanta, puxada por fios vindos do céu. | **Chefe: Carcaça** |

## Ato II: A Cidade dos Cabos (azul-petróleo e néon magenta, chuva)

| Fase | Nome | Cena antes da fase | Novidade no jogo |
|---|---|---|---|
| 4 | Chuva de estática | Prédios amarrados uns aos outros. A voz da Tecelã chama Kiro pelo nome. | Praga **Casulo**, blindada. Torre **Sino**, dano em área |
| 5 | Duas portas | Lume encontra um desenho antigo: o chapéu de Kiro, assinado. | Duas entradas de pragas ao mesmo tempo |
| 6 | A marionete | Outro ronin, igual a Kiro, bloqueia a ponte. | **Chefe: O Reflexo**, que desliga torres por onde passa |

## Ato III: A Lua (amarelo pálido e nanquim, o céu fica embaixo)

| Fase | Nome | Cena antes da fase | Novidade no jogo |
|---|---|---|---|
| 7 | Subida | Kiro escala o cabo principal. A cidade fica pequena. | Praga **Enxame**, que se divide ao morrer. Torre **Lâmina**, longo alcance |
| 8 | A Tecelã | Ela explica: criou as pragas para trazê-lo de volta para casa. | **Chefe final** em três etapas, que corta e refaz o labirinto |

**Final:** o jogador escolhe cortar o último cabo (Kiro fica livre, a lua apaga) ou reatá-lo (Kiro fica, as pragas dormem).

## Como contar

- **Antes de cada fase:** 2 a 4 quadros em estilo quadrinho, com zoom lento, texto curto e botão "pular".
- **Durante a fase:** falas de Lume em momentos-chave (praga nova, chefe, vida baixa).
- **Entre fases:** um mapa vertical em que o cabo sobe do pântano até a lua, mostrando o progresso.

## O que faz o jogador voltar

- 1 a 3 luas por fase, conforme a vida que sobrar.
- Luas compram melhorias permanentes das torres.
- Cada fase vencida revela um fragmento da memória de Kiro.
- Progresso salvo no aparelho.

## Complexidade visual

- Cenário próprio por ato, com camadas em movimento (névoa, chuva, estrelas).
- Obstáculos no mapa (sucata, postes), diferentes em cada fase.
- Torres com 3 níveis visíveis: o chapéu ganha cordas, talismãs e brilho.
- Chefes grandes, ocupando várias células, com entrada animada.
- Impactos com faíscas, números de dano e tremor de tela.

## Ordem de construção

1. **Fatia jogável do Ato I:** mapa de fases, quadros de história, fases 1 a 3, torre Teia, Vespa, chefe Carcaça, luas e progresso salvo.
2. **Ato II**, ajustado pelo que aprendermos jogando o Ato I.
3. **Ato III** e os dois finais.

## Ilustrações dos quadros

Para manter o traço da arte original, gere as imagens na mesma ferramenta, usando a imagem do ronin como referência. Comece cada pedido com: "mesmo estilo de quadrinho e mesmo personagem, traço de nanquim, verde-escuro, mostarda e cabos vermelhos, formato vertical".

| Arquivo | Cena |
|---|---|
| `assets/story/f1-1.png` | O ronin desligado, meio soterrado em sucata, lua atrás |
| `assets/story/f1-2.png` | Close do visor verde acendendo |
| `assets/story/f1-3.png` | Um olho vermelho surgindo na escuridão |
| `assets/story/f2-1.png` | Pequeno drone-lanterna preso em cabos vermelhos |
| `assets/story/f3-1.png` | Carcaça gigante erguida por fios que vêm do céu |

Hoje o jogo usa quadros desenhados em código (`src/presentation/screens/story/scenes.ts`). Quando as imagens existirem, elas precisam ser ligadas a cada quadro no código.
