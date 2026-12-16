import type { CivilizationConfig, CivilizationId } from '../types/game';

export const CIVILIZATIONS: Record<CivilizationId, CivilizationConfig> = {
  greece: {
    id: 'greece',
    name: 'Helenos (Grecia)',
    subtitle: 'Polis, Filosofía y Falange',
    accentColor: '#38bdf8',
    badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    borderClass: 'border-sky-500/50 hover:border-sky-400',
    description:
      'Ciudades-estado disciplinadas que dominan el territorio mediante cultura, investigación rápida y muros infranqueables.',
    passiveTitle: 'Aura de la Polis',
    passiveDescription: '+15% velocidad de construcción y +20% defensa en murallas y cumbres.',
    uniqueBuildingName: 'Ágora Olímpica',
    uniqueBuildingDescription:
      'Aumenta la influencia cultural en el mapa y acelera el entrenamiento de hoplitas.',
    favoredBiome: 'mountain',
    bonuses: {
      productionMultiplier: { stone: 1.1 },
      buildSpeedMultiplier: 1.15,
      defenseBonus: 0.2,
    },
  },
  egypt: {
    id: 'egypt',
    name: 'Kemet (Egipto)',
    subtitle: 'Arquitectos del Nilo Eterno',
    accentColor: '#facc15',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    borderClass: 'border-amber-500/50 hover:border-amber-400',
    description:
      'Potencia económica incomparable capaz de levantar maravillas colosales y alimentar ejércitos masivos.',
    passiveTitle: 'Crecida del Nilo',
    passiveDescription: '+25% producción de alimento y +15% producción de piedra en valles fluviales.',
    uniqueBuildingName: 'Obelisco Solar',
    uniqueBuildingDescription:
      'Potencia la producción global de la aldea y revela movimientos enemigos a gran distancia.',
    favoredBiome: 'river',
    bonuses: {
      productionMultiplier: { food: 1.25, stone: 1.15 },
      buildSpeedMultiplier: 1.05,
      defenseBonus: 0.1,
    },
  },
  wallmapu: {
    id: 'wallmapu',
    name: 'Wallmapu (Mapuche)',
    subtitle: 'Señores del Bosque y la Guerra Táctica',
    accentColor: '#34d399',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    borderClass: 'border-emerald-500/50 hover:border-emerald-400',
    description:
      'Estrategas indomables expertos en emboscadas, guerra de guerrillas y aprovechamiento del terreno natural.',
    passiveTitle: 'Táctica de Malón',
    passiveDescription: '+25% producción de madera y bonificación letal en bosques nativos.',
    uniqueBuildingName: 'Rewe Sagrado',
    uniqueBuildingDescription:
      'Concede bendiciones de los espíritus ancestrales (Pillán) y oculta tropas en marcha.',
    favoredBiome: 'forest',
    bonuses: {
      productionMultiplier: { wood: 1.25, metal: 1.1 },
      buildSpeedMultiplier: 1.1,
      defenseBonus: 0.25,
    },
  },
  rapanui: {
    id: 'rapanui',
    name: 'Rapa Nui (Te Pito o Te Henua)',
    subtitle: 'Guardianes del Mana Ancestral',
    accentColor: '#c084fc',
    badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    borderClass: 'border-purple-500/50 hover:border-purple-400',
    description:
      'Civilización mística de navegantes y escultores megalíticos que canalizan el poder espiritual del Mana.',
    passiveTitle: 'Red de Moai',
    passiveDescription: '+15% en todos los recursos gracias a la armonía espiritual de sus altares costeros.',
    uniqueBuildingName: 'Ahu Ceremonial',
    uniqueBuildingDescription:
      'Erige Moais que protegen la frontera y drenan la moral de los ejércitos invasores.',
    favoredBiome: 'coast',
    bonuses: {
      productionMultiplier: { wood: 1.15, stone: 1.15, metal: 1.15, food: 1.15 },
      buildSpeedMultiplier: 1.0,
      defenseBonus: 0.15,
    },
  },
};
