export type AuraLevel = 'low' | 'mid' | 'high';
export type StatKey = 'strength' | 'vitality' | 'focus' | 'spirit';

export type SentimentId =
  | 'introspective_deep'
  | 'introspective_light'
  | 'intense_focus'
  | 'calm_balanced'
  | 'balanced'
  | 'driven'
  | 'positive_acoustic'
  | 'positive_light'
  | 'joy_flow';

export type BuffId =
  | 'journaling_sombra'
  | 'reflexao_guiada'
  | 'treino_furia'
  | 'meditacao_suave'
  | 'none'
  | 'foco_treino'
  | 'spirit_boost_10'
  | 'gratidao_ativa'
  | 'fluxo_alegria';

export interface AudioFeature {
  valence: number;
  energy: number;
}

export interface AuraResult {
  name: string;
  dominantSentiment: SentimentId;
  buffActive: BuffId;
  statBoost: Partial<Record<StatKey, number>>;
}

export interface AuraDisplay {
  name: string;
  sentiment: string;
  buff: string;
  boosts: { code: string; label: string; value: number }[];
  boostsText: string;
}

export const STAT_LABELS: Record<StatKey, { code: string; label: string }> = {
  strength: { code: 'STR', label: 'Força' },
  vitality: { code: 'VIT', label: 'Vitalidade' },
  focus: { code: 'INT', label: 'Mente' },
  spirit: { code: 'SPR', label: 'Espírito' },
};

export const SENTIMENT_LABELS: Record<SentimentId, string> = {
  introspective_deep: 'Introspecção profunda',
  introspective_light: 'Introspecção leve',
  intense_focus: 'Foco intenso',
  calm_balanced: 'Calma e equilíbrio',
  balanced: 'Equilíbrio',
  driven: 'Determinação',
  positive_acoustic: 'Paz e positividade',
  positive_light: 'Positividade leve',
  joy_flow: 'Alegria e fluxo',
};

export const BUFF_LABELS: Record<BuffId, string> = {
  journaling_sombra: 'Diário das Sombras',
  reflexao_guiada: 'Reflexão Guiada',
  treino_furia: 'Treino da Fúria',
  meditacao_suave: 'Meditação Suave',
  none: 'Nenhum',
  foco_treino: 'Foco no Treino',
  spirit_boost_10: 'Impulso de Espírito (+10%)',
  gratidao_ativa: 'Gratidão Ativa',
  fluxo_alegria: 'Fluxo de Alegria',
};

const LOW_THRESHOLD = 0.4;
const HIGH_THRESHOLD = 0.6;

function classify(value: number): AuraLevel {
  if (value < LOW_THRESHOLD) return 'low';
  if (value > HIGH_THRESHOLD) return 'high';
  return 'mid';
}

const AURA_TABLE: Record<string, AuraResult> = {
  'low-low': {
    name: 'Aura Sombria',
    dominantSentiment: 'introspective_deep',
    buffActive: 'journaling_sombra',
    statBoost: { spirit: 5 },
  },
  'low-mid': {
    name: 'Aura Sombria Leve',
    dominantSentiment: 'introspective_light',
    buffActive: 'reflexao_guiada',
    statBoost: { spirit: 3 },
  },
  'low-high': {
    name: 'Aura Guerreira',
    dominantSentiment: 'intense_focus',
    buffActive: 'treino_furia',
    statBoost: { strength: 5 },
  },
  'mid-low': {
    name: 'Aura Serena',
    dominantSentiment: 'calm_balanced',
    buffActive: 'meditacao_suave',
    statBoost: { spirit: 2, vitality: 2 },
  },
  'mid-mid': {
    name: 'Aura do Viajante',
    dominantSentiment: 'balanced',
    buffActive: 'none',
    statBoost: {},
  },
  'mid-high': {
    name: 'Aura do Bravo',
    dominantSentiment: 'driven',
    buffActive: 'foco_treino',
    statBoost: { strength: 3, focus: 2 },
  },
  'high-low': {
    name: 'Aura de Harmonia',
    dominantSentiment: 'positive_acoustic',
    buffActive: 'spirit_boost_10',
    statBoost: { spirit: 5 },
  },
  'high-mid': {
    name: 'Aura de Harmonia Leve',
    dominantSentiment: 'positive_light',
    buffActive: 'gratidao_ativa',
    statBoost: { spirit: 3 },
  },
  'high-high': {
    name: 'Aura Entusiasta',
    dominantSentiment: 'joy_flow',
    buffActive: 'fluxo_alegria',
    statBoost: { focus: 3, vitality: 2 },
  },
};

export function calculateAura(features: AudioFeature[]): AuraResult {
  if (features.length === 0) {
    return AURA_TABLE['mid-mid'];
  }

  const avgValence = features.reduce((sum, feature) => sum + feature.valence, 0) / features.length;
  const avgEnergy = features.reduce((sum, feature) => sum + feature.energy, 0) / features.length;

  const key = `${classify(avgValence)}-${classify(avgEnergy)}`;

  return AURA_TABLE[key] ?? AURA_TABLE['mid-mid'];
}

export function toAuraDisplay(aura: AuraResult): AuraDisplay {
  const boosts = (Object.entries(aura.statBoost) as [StatKey, number][]).map(
    ([key, value]) => ({
      code: STAT_LABELS[key].code,
      label: STAT_LABELS[key].label,
      value,
    })
  );

  return {
    name: aura.name,
    sentiment: SENTIMENT_LABELS[aura.dominantSentiment],
    buff: BUFF_LABELS[aura.buffActive],
    boosts,
    boostsText: boosts.map((boost) => `+${boost.value}% em ${boost.label}`).join(' · '),
  };
}