# Firewall TD

Tower defense de labirinto: um ronin cibernético sob a lua. Expo + React Native + Skia.

## Rodar

```bash
npm start          # depois leia o QR code com o Expo Go
npm run android    # emulador ou celular via USB
npm test           # regras e simulação de balanceamento
npm run typecheck
npx expo lint
```

## Arquitetura

```
src/
  app/             rotas do Expo Router (só ligam a URL a uma tela)
  presentation/    telas, componentes e desenho com Skia
  application/     casos de uso do perfil (vencer fase, comprar melhoria)
  domain/          regras do jogo em TypeScript puro
  infrastructure/  armazenamento no aparelho
  composition.ts   liga os casos de uso ao armazenamento
```

As dependências apontam para dentro: `presentation → application → domain`. A camada `infrastructure` implementa as interfaces de `application/ports`. O `npx expo lint` acusa importações na direção errada.

## Onde mexer

| Para mudar | Arquivo |
|---|---|
| Tamanho do mapa | `src/domain/game/board.ts` |
| Torres e inimigos | `src/domain/game/towers.ts`, `enemies.ts` |
| Fases: obstáculos, ondas e créditos | `src/domain/campaign/levels.ts` |
| Luas e desbloqueio | `src/domain/campaign/progress.ts` |
| Melhorias compradas com luas | `src/domain/upgrades/catalog.ts` |
| Textos da história e falas do Lume | `src/domain/story/script.ts` |
| Regras de construção, movimento e combate | `src/domain/game/` |
| Desenho da partida | `src/presentation/screens/battle/render/` |
| Figuras (torres, pragas, ronin) | `src/presentation/skia/sprites.ts` |
| Obstáculos de cada ato | `src/presentation/skia/obstacles.ts` |
| Paleta | `src/presentation/theme.ts` |
| Plano da campanha | `docs/storyboard.md` |
