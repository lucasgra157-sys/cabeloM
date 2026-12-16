import { buildStrands, computeTiming } from '../canvas/renderer';
import {
  CHARACTERS,
  COLORS,
  HAIR_EFFECTS,
  HAIR_STYLES,
  SCENARIOS,
} from '../data/catalog';
import { EpisodeConfig, SceneItem } from '../types/studio';

export interface SeoBundle {
  suggestedTitles: string[];
  description: string;
  tags: string[];
  hashtags: string[];
}

function formatStamp(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m.toString().padStart(2, '0')}:${rem.toString().padStart(2, '0')}`;
}

export function generateYouTubeSeo(
  cfg: EpisodeConfig,
  strandCount: number,
  scenes: SceneItem[] = []
): SeoBundle {
  const charInfo =
    CHARACTERS.find((c) => c.id === cfg.character) || CHARACTERS[0];
  const styleInfo =
    HAIR_STYLES.find((s) => s.id === cfg.style) || HAIR_STYLES[0];
  const scenarioInfo =
    SCENARIOS.find((s) => s.id === cfg.scenario) || SCENARIOS[0];
  const effectInfo =
    HAIR_EFFECTS.find((e) => e.id === (cfg.effect || 'none')) ||
    HAIR_EFFECTS[0];
  const colorName =
    cfg.color < 0 ? 'Colorida' : COLORS[cfg.color]?.[0] || 'Amarela';

  const count = scenes.length;

  const suggestedTitles =
    count > 1
      ? [
          `${count} Cabelos Malucos de Massinha! Maratona Canal Kids (${charInfo.name} e Turma)`,
          `Especial ${count} Penteados Divertidos de Massinha! | Vídeo Infantil`,
          `Qual Cabelo Maluco Ficou Melhor? ${count} Cenas de Massinha Colorida!`,
        ]
      : [
          `Cabelo Maluco de Massinha ${styleInfo.name} do ${charInfo.name}! (${scenarioInfo.name})`,
          `Como Fazer Cabelo ${styleInfo.name} de Massinha ${colorName} | Massinha Kids`,
          `${charInfo.name} Ganhou um Cabelo ${styleInfo.name} Gigante! Vídeo Infantil`,
        ];

  const hashtags = [
    '#CabeloMaluco',
    '#MassinhaKids',
    `#${charInfo.name.replace(/\s+/g, '')}`,
    '#CanalInfantil',
    '#PlayDohBrasil',
  ];

  let chapterLines: string[] = [];
  if (count > 1) {
    let cursor = 0;
    chapterLines = scenes.map((sc, idx) => {
      const scChar =
        CHARACTERS.find((c) => c.id === sc.config.character) || CHARACTERS[0];
      const scStyle =
        HAIR_STYLES.find((s) => s.id === sc.config.style) || HAIR_STYLES[0];
      const line = `${formatStamp(cursor)} Cena ${idx + 1}: ${scChar.name} — Cabelo ${scStyle.name}`;
      const stCount = buildStrands(sc.config).length;
      cursor += computeTiming(stCount, sc.config.speed).total;
      return line;
    });
  } else {
    chapterLines = [
      '00:00 Abertura e desafio do cabelo maluco',
      `00:02 Modelando o cabelo ${styleInfo.name.toLowerCase()} do ${charInfo.name}`,
      '00:09 Resultado final e festa das estrelinhas!',
    ];
  }

  const effectSnippet =
    effectInfo.id !== 'none' ? ` com efeito ${effectInfo.name.toLowerCase()}` : '';

  const introLine =
    count > 1
      ? `Oi, turminha! Hoje tem um vídeo completo com ${count} cenas de Cabelo Maluco de Massinha no Canal Massinha Kids!`
      : `Oi, turminha! No episódio de hoje do Canal Massinha Kids, o personagem ${charInfo.name} (${charInfo.role}) foi até o cenário ${scenarioInfo.name} para fazer um penteado ${styleInfo.name} super divertido${effectSnippet} com massinha ${colorName.toLowerCase()}!`;

  const description = [
    introLine,
    '',
    count > 1
      ? `Assista do começo ao fim e escolha nos comentários qual dos ${count} penteados ficou mais maluco!`
      : `Vamos contar juntos os ${strandCount} fios de massinha e ver como esse cabelo maluco ficou incrível!`,
    '',
    'Capítulos do vídeo:',
    ...chapterLines,
    '',
    'Se inscreva no canal e deixe o seu joinha para mais vídeos de massinha infantil!',
    '',
    hashtags.join(' '),
  ].join('\n');

  const tags = [
    'cabelo maluco de massinha',
    'massinha de modelar',
    'vídeo infantil',
    'canal kids',
    `cabelo ${styleInfo.name.toLowerCase()}`,
    `${charInfo.name.toLowerCase()} massinha`,
    `cenário ${scenarioInfo.name.toLowerCase()}`,
    `massinha ${colorName.toLowerCase()}`,
    ...(effectInfo.id !== 'none' ? [`efeito ${effectInfo.name.toLowerCase()}`] : []),
    'desenho infantil',
    'brincadeira para crianças',
    'massinha play doh',
    'penteado maluco',
  ];

  return {
    suggestedTitles,
    description,
    tags,
    hashtags,
  };
}
