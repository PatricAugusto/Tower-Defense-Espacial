# Firewall TD

Tower defense de labirinto, tema ciberespacial. Expo + React Native + Skia.

## Rodar

```bash
npm start          # depois leia o QR code com o Expo Go
npm run android    # emulador ou celular via USB
npm test           # regras e simulação de balanceamento
npm run typecheck
```

## Onde mexer

| Arquivo | Conteúdo |
|---|---|
| `src/game/config.ts` | Tamanho do mapa, custos, dano e ondas |
| `src/game/engine.ts` | Regras do jogo (TypeScript puro) |
| `src/game/path.ts` | Cálculo da rota pelo labirinto |
| `src/ui/drawGame.ts` | Desenho com Skia |
| `src/ui/GameScreen.tsx` | Tela, placar e toques |
