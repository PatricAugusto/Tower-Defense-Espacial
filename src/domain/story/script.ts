/** Roteiro da história: textos e qual quadro acompanha cada um. */
export type Scene = 'sucata' | 'visor' | 'olho' | 'lanterna' | 'carcaca' | 'fios' | 'cidade' | 'desenho' | 'reflexo';
export type Panel = { scene: Scene; speaker?: 'Lume' | 'Kiro' | '???'; text: string };

/** Quadros exibidos antes de cada fase. */
export const STORY: Record<number, Panel[]> = {
  1: [
    { scene: 'sucata', text: 'Pântano de Sucata. Alguma coisa dorme aqui há muito tempo.' },
    { scene: 'visor', speaker: 'Kiro', text: '...quem me ligou?' },
    { scene: 'olho', text: 'No escuro, um olho vermelho responde. Depois, outro.' },
  ],
  2: [
    { scene: 'lanterna', speaker: 'Lume', text: 'Ei! Aqui! Esses fios me pegaram faz três luas.' },
    { scene: 'lanterna', speaker: 'Lume', text: 'Me solta e eu acendo o caminho. E te ensino a fazer Teias.' },
  ],
  3: [
    { scene: 'fios', speaker: 'Lume', text: 'Repara nos cabos das pragas. São iguais aos do seu chapéu.' },
    { scene: 'carcaca', text: 'Uma carcaça enorme se levanta, puxada por fios que descem do céu.' },
    { scene: 'carcaca', speaker: '???', text: 'Volte para casa, Kiro.' },
  ],
  4: [
    { scene: 'fios', speaker: 'Lume', text: 'Os fios sobem até a cidade. E da cidade... até a lua.' },
    { scene: 'cidade', text: 'Cidade dos Cabos. Chove estática, e os prédios se seguram uns nos outros.' },
    { scene: 'cidade', speaker: '???', text: 'Kiro. Kiro. Você demorou tanto.' },
    { scene: 'cidade', speaker: 'Lume', text: 'Trouxe um Sino do pântano. O toque dele atravessa qualquer casca.' },
  ],
  5: [
    { scene: 'desenho', speaker: 'Lume', text: 'Olha isto na parede. Um desenho bem antigo.' },
    { scene: 'desenho', text: 'É o chapéu de Kiro, amarra por amarra. No canto, uma assinatura: T.' },
    { scene: 'visor', speaker: 'Kiro', text: '...eu conheço essa letra.' },
  ],
  6: [
    { scene: 'reflexo', text: 'Na ponte, alguém espera. Mesmo chapéu, mesma espada.' },
    { scene: 'reflexo', speaker: '???', text: 'Ela me fez quando você não voltou.' },
    { scene: 'visor', speaker: 'Kiro', text: 'Então sai da minha frente.' },
  ],
};

/** Encerramento do último ato disponível. */
export const OUTRO: Panel[] = [
  { scene: 'reflexo', speaker: '???', text: 'Ela não quer te ferir. Só não sabe mais pedir.' },
  { scene: 'fios', speaker: 'Lume', text: 'O cabo principal. Daqui para cima, só a lua.' },
];

/** Fala do Lume quando um inimigo aparece pela primeira vez. */
export const ENEMY_LINES = {
  praga: 'Pragas! Faça elas andarem bastante antes de chegar em você.',
  vespa: 'Vespas são rápidas. Uma Teia no caminho segura elas.',
  carcaca: 'É a Carcaça! Ela solta pragas enquanto anda. Concentre tudo nela!',
  casulo: 'Casulo! A casca aguenta golpes fracos. O Sino atravessa.',
  reflexo: 'É o Reflexo! O pulso dele cala as torres perto. Espalhe a defesa!',
} as const;

export const LEVEL_TIPS: Record<number, string> = {
  1: 'Toque na grade para erguer sentinelas. Elas também são paredes.',
  2: 'Nova torre: Teia. Quase não fere, mas deixa o inimigo lento.',
  3: 'Junte Teias e Kasas. Algo grande está vindo na última onda.',
  4: 'Nova torre: Sino. Toca em todos ao redor de uma vez.',
  5: 'Duas entradas! Faça os dois caminhos passarem pelas mesmas torres.',
  6: 'O Reflexo vem na última onda. Não dependa de um ponto só.',
};
