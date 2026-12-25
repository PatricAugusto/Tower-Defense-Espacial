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

## Onde mexer

| Arquivo | Conteúdo |
|---|---|
| `src/game/config.ts` | Tamanho do mapa, torres e inimigos |
| `src/game/levels.ts` | Fases: obstáculos, ondas e créditos |
| `src/story.ts` | Textos da história e falas do Lume |
| `src/progress.ts` | Progresso salvo no aparelho |
| `docs/storyboard.md` | Plano da campanha |
| `src/game/engine.ts` | Regras do jogo (TypeScript puro) |
| `src/game/path.ts` | Cálculo da rota pelo labirinto |
| `src/ui/drawGame.ts` | Desenho de cada quadro com Skia |
| `src/ui/art/` | Figuras (torres, pragas, ronin, portal) e cenário |
| `src/ui/theme.ts` | Paleta tirada de `assets/art/ronin.png` |
| `src/app/` | Telas (Expo Router): abertura e jogo |
| `src/ui/GameScreen.tsx` | Tela, placar e toques |
