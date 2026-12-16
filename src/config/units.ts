import type { CivilizationId, FormationType, UnitConfig, UnitId } from '../types/game';

interface CivUnitSeed {
  civ: CivilizationId;
  vanguard: [string, string, string];
  cavalry: [string, string, string];
  mystic: [string, string, string];
}

const SEEDS: CivUnitSeed[] = [
  {
    civ: 'wallmapu',
    vanguard: ['kona_warrior', 'Guerrero Kona', 'Infantería ágil con mazas Lonkoquilquil y picas de colihue.'],
    cavalry: ['weichafe_rider', 'Jinete Weichafe', 'Caballería ligera experta en ataques relámpago Malón.'],
    mystic: ['machi_shaman', 'Guardián del Pillán', 'Invoca tormentas volcánicas del sur para romper filas.'],
  },
  {
    civ: 'inca',
    vanguard: ['aucak_warrior', 'Guerrero Aucak', 'Soldados imperiales con porras estrelladas de bronce y escudos acolchados.'],
    cavalry: ['chasqui_scout', 'Corredor Chasqui', 'Hostigadores velozmente desplegados desde los caminos andinos.'],
    mystic: ['inti_priest', 'Sacerdote de Inti', 'Concentra espejos solares que ciegan y desmoralizan al enemigo.'],
  },
  {
    civ: 'aztec',
    vanguard: ['jaguar_warrior', 'Guerrero Jaguar', 'Élite de asalto armada con Macuahuitl de obsidiana afilada.'],
    cavalry: ['eagle_warrior', 'Guerrero Águila', 'Exploradores de choque que golpean rápido y capturan botín.'],
    mystic: ['quetzal_priest', 'Invocador de Quetzalcóatl', 'Canaliza rituales solares que potencian el ataque aliado.'],
  },
  {
    civ: 'greece',
    vanguard: ['hoplite', 'Hoplita de Falange', 'Infantería pesada con escudo Aspis y lanza Dory.'],
    cavalry: ['hetairoi', 'Caballería Hetairoi', 'Guardia montada especializada en romper flancos.'],
    mystic: ['hellenic_ballista', 'Escorpión de Arquímedes', 'Artillería de torsión que perfora escudos a distancia.'],
  },
  {
    civ: 'rome',
    vanguard: ['legionary', 'Legionario Romano', 'Formación Testudo con Gladius y Pilum de hierro.'],
    cavalry: ['equites', 'Caballería Equites', 'Jinetes disciplinados para persecución y saqueo.'],
    mystic: ['roman_onager', 'Onagro Imperial', 'Catapulta pesada capaz de demoler fortificaciones.'],
  },
  {
    civ: 'norse',
    vanguard: ['huscarl', 'Huscarl del Escudo', 'Veteranos con hachas danesas y escudos redondos reforzados.'],
    cavalry: ['berserker_raider', 'Saqueador Berserker', 'Guerreros frenéticos de altísimo ataque y capacidad de botín.'],
    mystic: ['seidr_valkyrie', 'Valkiria Seidr', 'Canaliza runas de Odín sobre el campo de batalla.'],
  },
  {
    civ: 'egypt',
    vanguard: ['anubis_guard', 'Guardia de Anubis', 'Guerreros templarios armados con espadas curvas Khopesh.'],
    cavalry: ['sun_chariot', 'Carro Solar de Ra', 'Carros ligeros con arqueros de élite de gran movilidad.'],
    mystic: ['scarab_priest', 'Sacerdote del Escarabajo', 'Invoca fuego solar y protege la moral de la vanguardia.'],
  },
  {
    civ: 'carthage',
    vanguard: ['sacred_band', 'Banda Sagrada', 'Infantería ciudadana pesada con lanzas largas y armadura púnica.'],
    cavalry: ['numidian_cavalry', 'Jinete Númida', 'Caballería ligera maestra en hostigamiento y retirada.'],
    mystic: ['war_elephant', 'Elefante de Guerra', 'Bestia blindada que aplasta cualquier formación frontal.'],
  },
  {
    civ: 'persia',
    vanguard: ['immortal_guard', 'Inmortal Persa', 'Guardia imperial de élite con lanza corta y arco compuesto.'],
    cavalry: ['cataphract', 'Catafracto Real', 'Caballería completamente acorazada de impacto devastador.'],
    mystic: ['magi_fire', 'Mago de Ahura Mazda', 'Proyecta fuego sagrado sobre las líneas enemigas.'],
  },
  {
    civ: 'rapanui',
    vanguard: ['matatoa', 'Guerrero Matatoa', 'Élite armada con lanzas Mataa de obsidiana volcánica.'],
    cavalry: ['tangata_manu', 'Explorador Tangata Manu', 'Campeones de Orongo que atacan desde ángulos imposibles.'],
    mystic: ['moai_warden', 'Coloso de Mana', 'Portadores de tótems ancestrales imbuyendo energía espiritual.'],
  },
  {
    civ: 'han',
    vanguard: ['jian_halberdier', 'Alabardero Han', 'Infantería imperial con alabardas Ji y armadura laminar.'],
    cavalry: ['steppe_lancer', 'Lancero de la Ruta de la Seda', 'Caballería pesada entrenada para cargas frontales.'],
    mystic: ['chu_ko_nu', 'Ballestero de Repetición', 'Dispara ráfagas continuas de virotes antes del choque.'],
  },
  {
    civ: 'japan',
    vanguard: ['ashigaru_yari', 'Lanceros Yari', 'Muro disciplinado de picas largas que detiene cargas.'],
    cavalry: ['samurai_cavalry', 'Samurái Montado', 'Élite con armadura O-Yoroi y katana de acero plegado.'],
    mystic: ['onmyoji_mystic', 'Místico Onmyoji', 'Invoca espíritus Kami para alterar el curso de la batalla.'],
  },
];

const builtUnits: Record<UnitId, UnitConfig> = {};

for (const s of SEEDS) {
  builtUnits[s.vanguard[0]] = {
    id: s.vanguard[0],
    civilization: s.civ,
    name: s.vanguard[1],
    role: 'Vanguardia',
    attack: 44,
    defense: 54,
    carryCapacity: 55,
    trainTimeSeconds: 8,
    requiredBarracksLevel: 1,
    cost: { wood: 75, stone: 60, metal: 80, food: 60 },
    lore: s.vanguard[2],
  };

  builtUnits[s.cavalry[0]] = {
    id: s.cavalry[0],
    civilization: s.civ,
    name: s.cavalry[1],
    role: 'Choque / Movilidad',
    attack: 82,
    defense: 42,
    carryCapacity: 110,
    trainTimeSeconds: 14,
    requiredBarracksLevel: 2,
    cost: { wood: 145, stone: 75, metal: 155, food: 120 },
    lore: s.cavalry[2],
  };

  builtUnits[s.mystic[0]] = {
    id: s.mystic[0],
    civilization: s.civ,
    name: s.mystic[1],
    role: 'Místico / Asedio',
    attack: 122,
    defense: 64,
    carryCapacity: 80,
    trainTimeSeconds: 21,
    requiredBarracksLevel: 4,
    cost: { wood: 200, stone: 190, metal: 185, food: 150 },
    lore: s.mystic[2],
  };
}

export const UNITS_CONFIG: Record<UnitId, UnitConfig> = builtUnits;

export function getStarterUnitForCiv(civ: CivilizationId): UnitId {
  const found = Object.values(UNITS_CONFIG).find(
    (u) => u.civilization === civ && u.requiredBarracksLevel === 1
  );
  return found ? found.id : 'kona_warrior';
}

export const FORMATIONS_CONFIG: Record<
  FormationType,
  {
    id: FormationType;
    name: string;
    beats: FormationType;
    losesTo: FormationType;
    description: string;
  }
> = {
  shield_wall: {
    id: 'shield_wall',
    name: 'Muro de Escudos',
    beats: 'flank',
    losesTo: 'wedge',
    description: 'Frente compacto impenetrable. Vence a Emboscada de Flanco (+25%), pero sufre ante Carga en Cuña.',
  },
  wedge: {
    id: 'wedge',
    name: 'Carga en Cuña',
    beats: 'shield_wall',
    losesTo: 'flank',
    description: 'Punta de lanza concentrada. Rompe el Muro de Escudos (+25%), pero queda expuesta a flanqueos.',
  },
  flank: {
    id: 'flank',
    name: 'Emboscada de Flanco',
    beats: 'wedge',
    losesTo: 'shield_wall',
    description: 'Ataque envolvente desde los costados. Rodea la Carga en Cuña (+25%), pero choca contra Muro de Escudos.',
  },
};
