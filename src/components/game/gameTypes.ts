/**
 * Open-World Game data structures and configuration for Apex Velocity 4K.
 */

export type GraphicQuality = 'low' | 'medium' | 'high' | 'ultra';

export interface GraphicsPresetConfig {
  id: GraphicQuality;
  label: string;
  shortLabel: string;
  tagline: string;
  pixelRatioCap: number;
  shadowsEnabled: boolean;
  shadowMapSize: number;
  softShadows: boolean;
  cameraFar: number;
  maxDrawDistance: number;
  trafficLODDistance: number;
  maxVisibleTraffic: number;
  particleDensity: number;
  enableEnvironmentMap: boolean;
  environmentIntensity: number;
  headlightShadows: boolean;
  enableUnderglowLight: boolean;
  fogDensityMult: number;
  toneMappingExposure: number;
}

export const GRAPHICS_PRESETS: Record<GraphicQuality, GraphicsPresetConfig> = {
  low: {
    id: 'low',
    label: 'Low-End',
    shortLabel: 'Low',
    tagline: 'Max FPS · Battery Saver',
    pixelRatioCap: 0.78,
    shadowsEnabled: false,
    shadowMapSize: 512,
    softShadows: false,
    cameraFar: 520,
    maxDrawDistance: 340,
    trafficLODDistance: 75,
    maxVisibleTraffic: 8,
    particleDensity: 0.25,
    enableEnvironmentMap: false,
    environmentIntensity: 0,
    headlightShadows: false,
    enableUnderglowLight: false,
    fogDensityMult: 1.55,
    toneMappingExposure: 1.12,
  },
  medium: {
    id: 'medium',
    label: 'Balanced',
    shortLabel: 'Med',
    tagline: 'Smooth 60 FPS · Mobile',
    pixelRatioCap: 1.15,
    shadowsEnabled: true,
    shadowMapSize: 1024,
    softShadows: false,
    cameraFar: 900,
    maxDrawDistance: 650,
    trafficLODDistance: 125,
    maxVisibleTraffic: 16,
    particleDensity: 0.6,
    enableEnvironmentMap: true,
    environmentIntensity: 0.48,
    headlightShadows: false,
    enableUnderglowLight: true,
    fogDensityMult: 1.15,
    toneMappingExposure: 1.18,
  },
  high: {
    id: 'high',
    label: 'High-End',
    shortLabel: 'High',
    tagline: 'Crisp Shadows & Reflections',
    pixelRatioCap: 1.75,
    shadowsEnabled: true,
    shadowMapSize: 2048,
    softShadows: true,
    cameraFar: 1500,
    maxDrawDistance: 1200,
    trafficLODDistance: 185,
    maxVisibleTraffic: 26,
    particleDensity: 1.0,
    enableEnvironmentMap: true,
    environmentIntensity: 0.76,
    headlightShadows: true,
    enableUnderglowLight: true,
    fogDensityMult: 1.0,
    toneMappingExposure: 1.24,
  },
  ultra: {
    id: 'ultra',
    label: 'Ultra 4K',
    shortLabel: 'Ultra',
    tagline: 'Maximum Fidelity · Flagship',
    pixelRatioCap: 2.25,
    shadowsEnabled: true,
    shadowMapSize: 4096,
    softShadows: true,
    cameraFar: 1850,
    maxDrawDistance: 1600,
    trafficLODDistance: 240,
    maxVisibleTraffic: 26,
    particleDensity: 1.25,
    enableEnvironmentMap: true,
    environmentIntensity: 0.94,
    headlightShadows: true,
    enableUnderglowLight: true,
    fogDensityMult: 0.85,
    toneMappingExposure: 1.28,
  },
};

export type CharacterId =
  | 'ys_jagan'
  | 'chandrababu_naidu'
  | 'balen_shah'
  | 'kp_oli'
  | 'prachanda'
  | 'sher_bahadur_deuba'
  | 'rabi_lamichhane'
  | 'gagan_thapa'
  | 'madhav_nepal'
  | 'baburam_bhattarai'
  | 'harka_sampang'
  | 'rajendra_lingden'
  | 'upendra_yadav'
  | 'bidya_bhandari'
  | 'apex_racer';

export interface CharacterProfile {
  id: CharacterId;
  name: string;
  shortName: string;
  role: string;
  attireLabel: string;
  badgeColor: string;
  coatColor: string;
  innerShirtColor: string;
  pantsColor: string;
  shoeColor: string;
  skinColor: string;
  hairColor: string;
  topiStyle: 'dhaka' | 'bhadgaunle' | 'none' | 'cap';
  glassesStyle: 'dark_shades' | 'clear_frames' | 'visor' | 'none';
  facialHair: 'full_beard' | 'mustache' | 'stubble' | 'none';
  accentColor: string;
  hasShawl?: boolean;
  isDauraSuruwal?: boolean;
  isWaistcoat?: boolean;
  isSari?: boolean;
}

export const NEPALI_CHARACTERS: CharacterProfile[] = [
  {
    id: 'ys_jagan',
    name: 'Y. S. Jagan Mohan Reddy',
    shortName: 'Y.S. Jagan',
    role: 'Political Leader (AP)',
    attireLabel: 'Crisp White Formal Shirt & Trousers',
    badgeColor: '#0284c7',
    coatColor: '#f8fafc',
    innerShirtColor: '#ffffff',
    pantsColor: '#1e293b',
    shoeColor: '#18181b',
    skinColor: '#c99363',
    hairColor: '#141418',
    topiStyle: 'none',
    glassesStyle: 'none',
    facialHair: 'none',
    accentColor: '#10b981',
    isWaistcoat: false,
  },
  {
    id: 'chandrababu_naidu',
    name: 'N. Chandrababu Naidu',
    shortName: 'Chandrababu',
    role: 'Political Leader (AP)',
    attireLabel: 'Golden-Cream Kurta, Beard & Glasses',
    badgeColor: '#ca8a04',
    coatColor: '#fef08a',
    innerShirtColor: '#fef9c3',
    pantsColor: '#f8fafc',
    shoeColor: '#27272a',
    skinColor: '#c89668',
    hairColor: '#e2e8f0',
    topiStyle: 'none',
    glassesStyle: 'clear_frames',
    facialHair: 'full_beard',
    accentColor: '#eab308',
    isWaistcoat: true,
  },
  {
    id: 'balen_shah',
    name: 'Balen Shah',
    shortName: 'Balen',
    role: 'Mayor of Kathmandu',
    attireLabel: 'Black Blazer & Dark Shades',
    badgeColor: '#1e293b',
    coatColor: '#111318',
    innerShirtColor: '#1f2937',
    pantsColor: '#0f172a',
    shoeColor: '#18181b',
    skinColor: '#c99363',
    hairColor: '#141418',
    topiStyle: 'none',
    glassesStyle: 'dark_shades',
    facialHair: 'full_beard',
    accentColor: '#dc143c',
  },
  {
    id: 'kp_oli',
    name: 'KP Sharma Oli',
    shortName: 'KP Oli',
    role: 'Nepali Political Leader',
    attireLabel: 'Daura Suruwal & Dhaka Topi',
    badgeColor: '#b91c1c',
    coatColor: '#27272a',
    innerShirtColor: '#f5f0e6',
    pantsColor: '#ebe4d6',
    shoeColor: '#1c1917',
    skinColor: '#cfa074',
    hairColor: '#cbd5e1',
    topiStyle: 'dhaka',
    glassesStyle: 'clear_frames',
    facialHair: 'none',
    accentColor: '#dc2626',
    isDauraSuruwal: true,
  },
  {
    id: 'prachanda',
    name: 'Pushpa Kamal Dahal',
    shortName: 'Prachanda',
    role: 'Nepali Political Leader',
    attireLabel: 'Tailored Grey Coat & Topi',
    badgeColor: '#475569',
    coatColor: '#3f4754',
    innerShirtColor: '#f8fafc',
    pantsColor: '#333b48',
    shoeColor: '#18181b',
    skinColor: '#cb986b',
    hairColor: '#94a3b8',
    topiStyle: 'bhadgaunle',
    glassesStyle: 'none',
    facialHair: 'mustache',
    accentColor: '#e11d48',
  },
  {
    id: 'sher_bahadur_deuba',
    name: 'Sher Bahadur Deuba',
    shortName: 'S.B. Deuba',
    role: 'Nepali Political Leader',
    attireLabel: 'Navy Coat & Bhadgaunle Topi',
    badgeColor: '#1d4ed8',
    coatColor: '#1e2f4d',
    innerShirtColor: '#f4efe6',
    pantsColor: '#e7e0d2',
    shoeColor: '#1f1a17',
    skinColor: '#cca076',
    hairColor: '#e2e8f0',
    topiStyle: 'bhadgaunle',
    glassesStyle: 'none',
    facialHair: 'none',
    accentColor: '#2563eb',
    isDauraSuruwal: true,
  },
  {
    id: 'rabi_lamichhane',
    name: 'Rabi Lamichhane',
    shortName: 'Rabi',
    role: 'Nepali Political Leader',
    attireLabel: 'Cobalt Blazer & Sky Scarf',
    badgeColor: '#0284c7',
    coatColor: '#1e3a5f',
    innerShirtColor: '#f8fafc',
    pantsColor: '#172554',
    shoeColor: '#1c1917',
    skinColor: '#d0a074',
    hairColor: '#1e1b18',
    topiStyle: 'none',
    glassesStyle: 'none',
    facialHair: 'stubble',
    accentColor: '#38bdf8',
    hasShawl: true,
  },
  {
    id: 'gagan_thapa',
    name: 'Gagan Thapa',
    shortName: 'Gagan',
    role: 'Nepali Parliamentarian',
    attireLabel: 'Charcoal Coat & Kurta',
    badgeColor: '#047857',
    coatColor: '#292e36',
    innerShirtColor: '#f1f5f9',
    pantsColor: '#1e293b',
    shoeColor: '#1c1917',
    skinColor: '#cf9e72',
    hairColor: '#1c1917',
    topiStyle: 'none',
    glassesStyle: 'clear_frames',
    facialHair: 'none',
    accentColor: '#10b981',
  },
  {
    id: 'madhav_nepal',
    name: 'Madhav Kumar Nepal',
    shortName: 'M.K. Nepal',
    role: 'Nepali Political Leader',
    attireLabel: 'Slate Coat & Dhaka Topi',
    badgeColor: '#6d28d9',
    coatColor: '#334155',
    innerShirtColor: '#f8f5ef',
    pantsColor: '#1e293b',
    shoeColor: '#18181b',
    skinColor: '#cc9c70',
    hairColor: '#cbd5e1',
    topiStyle: 'dhaka',
    glassesStyle: 'clear_frames',
    facialHair: 'mustache',
    accentColor: '#c026d3',
    isDauraSuruwal: true,
  },
  {
    id: 'baburam_bhattarai',
    name: 'Baburam Bhattarai',
    shortName: 'B. Bhattarai',
    role: 'Nepali Political Leader',
    attireLabel: 'Brown Coat, Topi & Glasses',
    badgeColor: '#92400e',
    coatColor: '#5c4033',
    innerShirtColor: '#f5f0e6',
    pantsColor: '#3f3028',
    shoeColor: '#1c1917',
    skinColor: '#cfa278',
    hairColor: '#cbd5e1',
    topiStyle: 'bhadgaunle',
    glassesStyle: 'clear_frames',
    facialHair: 'mustache',
    accentColor: '#f59e0b',
  },
  {
    id: 'harka_sampang',
    name: 'Harka Sampang',
    shortName: 'Harka',
    role: 'Mayor of Dharan',
    attireLabel: 'Field Jacket & Mountain Cap',
    badgeColor: '#15803d',
    coatColor: '#2b3a30',
    innerShirtColor: '#d6d3d1',
    pantsColor: '#292524',
    shoeColor: '#3f2e21',
    skinColor: '#c79060',
    hairColor: '#18181b',
    topiStyle: 'cap',
    glassesStyle: 'none',
    facialHair: 'stubble',
    accentColor: '#22c55e',
    hasShawl: true,
  },
  {
    id: 'rajendra_lingden',
    name: 'Rajendra Lingden',
    shortName: 'R. Lingden',
    role: 'Nepali Political Leader',
    attireLabel: 'Daura Suruwal & Dhaka Topi',
    badgeColor: '#b45309',
    coatColor: '#18181b',
    innerShirtColor: '#f5f0e4',
    pantsColor: '#e7e0d0',
    shoeColor: '#18181b',
    skinColor: '#c9976b',
    hairColor: '#27272a',
    topiStyle: 'dhaka',
    glassesStyle: 'none',
    facialHair: 'none',
    accentColor: '#eab308',
    isDauraSuruwal: true,
  },
  {
    id: 'upendra_yadav',
    name: 'Upendra Yadav',
    shortName: 'U. Yadav',
    role: 'Nepali Political Leader',
    attireLabel: 'Nehru Waistcoat & Kurta',
    badgeColor: '#0f766e',
    coatColor: '#8c6d46',
    innerShirtColor: '#faf5eb',
    pantsColor: '#f5efe2',
    shoeColor: '#271e17',
    skinColor: '#bf8858',
    hairColor: '#94a3b8',
    topiStyle: 'none',
    glassesStyle: 'clear_frames',
    facialHair: 'mustache',
    accentColor: '#14b8a6',
    isWaistcoat: true,
  },
  {
    id: 'bidya_bhandari',
    name: 'Bidya Devi Bhandari',
    shortName: 'B.D. Bhandari',
    role: 'Former President of Nepal',
    attireLabel: 'Crimson & Gold Nepali Sari',
    badgeColor: '#9f1239',
    coatColor: '#9f1239',
    innerShirtColor: '#7f1d1d',
    pantsColor: '#881337',
    shoeColor: '#1c1917',
    skinColor: '#d2a278',
    hairColor: '#1f2937',
    topiStyle: 'none',
    glassesStyle: 'clear_frames',
    facialHair: 'none',
    accentColor: '#f5c542',
    hasShawl: true,
    isSari: true,
  },
  {
    id: 'apex_racer',
    name: 'Himalayan Driver',
    shortName: 'Driver',
    role: 'Apex Street Racer',
    attireLabel: 'Racing Jacket & Cyber Visor',
    badgeColor: '#be123c',
    coatColor: '#111622',
    innerShirtColor: '#0f172a',
    pantsColor: '#1e293b',
    shoeColor: '#f8fafc',
    skinColor: '#d4a373',
    hairColor: '#0f172a',
    topiStyle: 'cap',
    glassesStyle: 'visor',
    facialHair: 'none',
    accentColor: '#00e5ff',
  },
];

export function getCharacterProfile(id: CharacterId): CharacterProfile {
  return NEPALI_CHARACTERS.find((c) => c.id === id) || NEPALI_CHARACTERS[0];
}

export type TimeOfDay = 'midnight' | 'sunset' | 'daylight';
export type CameraMode = 'chase' | 'hood' | 'cockpit' | 'drone' | 'onfoot';
export type WeatherType = 'clear' | 'rain' | 'fog';
export type VehicleTune = 'hyper' | 'drift' | 'offroad' | 'beast';
export type PlayerMode = 'driving' | 'onfoot';
export type GameModeType = 'freeroam' | 'heist_mission' | 'police_chase' | 'circuit_race' | 'beast_mayhem';

export interface MissionData {
  id: string;
  title: string;
  tagline: string;
  description: string;
  district: string;
  targetPos: { x: number; z: number; name: string };
  rewardCash: number;
  rewardScore: number;
  timeLimitSec: number;
  timeRemainingSec: number;
  objectiveType: 'delivery' | 'speed_trap' | 'evade_police' | 'airtime' | 'eliminate_targets' | 'driveby_hit';
  progress: number;
  targetProgress: number;
  status: 'active' | 'completed' | 'failed';
}

export interface CarColorPreset {
  id: string;
  name: string;
  bodyColor: string;
  accentColor: string;
  underglowColor: string;
  roughness: number;
  metalness: number;
}

export interface CarCustomization {
  bodyColor: string;
  accentColor: string;
  underglowColor: string;
  metalness: number;
  roughness: number;
  accelMult: number;     // 0.5 to 2.5
  handlingMult: number;  // 0.5 to 2.5
  topSpeedMult: number;  // 0.8 to 1.35
  brakingMult: number;   // 0.5 to 2.0
  suspensionHeight: number; // 0.75 (slammed) to 1.35 (rally stance)
  suspensionStiffness: number; // 0.6 (plush) to 1.6 (race stiff)
  underglowMode: 'solid' | 'pulse' | 'rainbow';
  carbonFiberPackage: boolean;
}

export const DEFAULT_CAR_CUSTOMIZATION: CarCustomization = {
  bodyColor: '#dc143c',
  accentColor: '#f5c542',
  underglowColor: '#ff3355',
  metalness: 0.88,
  roughness: 0.12,
  accelMult: 1.0,
  handlingMult: 1.0,
  topSpeedMult: 1.0,
  brakingMult: 1.0,
  suspensionHeight: 1.0,
  suspensionStiffness: 1.0,
  underglowMode: 'solid',
  carbonFiberPackage: true,
};

export interface VehicleTuneConfig {
  id: VehicleTune;
  name: string;
  tagline: string;
  description: string;
  topSpeedKmh: number;
  accelMult: number;
  driftMult: number;
  weightTier: string;
}

export const VEHICLE_TUNES: Record<VehicleTune, VehicleTuneConfig> = {
  hyper: {
    id: 'hyper',
    name: 'Apex Hypercar',
    tagline: 'Track Aero & Laser Focus',
    description: 'Ultra-high top speed (340+ km/h), surgical cornering grip, and rapid kinetic recharge.',
    topSpeedKmh: 345,
    accelMult: 1.0,
    driftMult: 1.0,
    weightTier: 'Light Carbon (1,240 kg)',
  },
  drift: {
    id: 'drift',
    name: 'Drift Spec R',
    tagline: 'Twin-Turbo Smoke Machine',
    description: 'Loose rear differential for extreme angle drifts, high smoke density, and 2.5x stunt score multiplier.',
    topSpeedKmh: 310,
    accelMult: 1.15,
    driftMult: 1.8,
    weightTier: 'Balanced (1,380 kg)',
  },
  offroad: {
    id: 'offroad',
    name: 'Juggernaut Armor',
    tagline: 'Reinforced Stunt Brawler',
    description: 'Reinforced rollcage absorbing 60% of collision shock, +35% air-launch boost off ramps.',
    topSpeedKmh: 295,
    accelMult: 0.9,
    driftMult: 0.75,
    weightTier: 'Heavy Armored (1,850 kg)',
  },
  beast: {
    id: 'beast',
    name: 'Apex BEAST V12 Overdrive',
    tagline: 'Quad-Turbo 1,850 HP Monster',
    description: 'Demonic acceleration, active aerodynamic airbrake, 465+ km/h top speed, and kinetic shockwave impacts.',
    topSpeedKmh: 465,
    accelMult: 1.85,
    driftMult: 1.35,
    weightTier: 'Titanium Beast (1,450 kg)',
  },
};

export interface CityDistrict {
  id: string;
  name: string;
  accentColor: string;
  tagline: string;
  bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
}

export interface StuntRamp {
  id: string;
  x: number;
  z: number;
  rotation: number;
  name: string;
}

export interface SpeedTrap {
  id: string;
  x: number;
  z: number;
  targetKmh: number;
  recordKmh: number;
  name: string;
}

export interface OpenWorldCheckpoint {
  id: number;
  x: number;
  z: number;
  radius: number;
}

export interface HoloCollectible {
  id: number;
  x: number;
  y: number;
  z: number;
  collected: boolean;
  mesh?: any;
}

export interface SuspensionTelemetry {
  fl: number; // Front-Left damper compression % (0-100)
  fr: number; // Front-Right damper compression % (0-100)
  rl: number; // Rear-Left damper compression % (0-100)
  rr: number; // Rear-Right damper compression % (0-100)
}

export type BuildingInteriorType =
  | 'singha_durbar'
  | 'boudha_sanctum'
  | 'dharahara_deck'
  | 'durbar_palace'
  | 'pokhara_cafe'
  | 'customs_showroom'
  | 'thamel_house';

export interface BuildingEntrance {
  id: string;
  name: string;
  subtitle: string;
  district: string;
  interiorType: BuildingInteriorType;
  doorPos: { x: number; z: number };
  exitHeading: number;
  isLandmark?: boolean;
}

export interface InteriorHotspot {
  id: string;
  title: string;
  subtitle: string;
  actionLabel: string;
  x: number;
  z: number;
  radius: number;
  type:
    | 'npc_leader'
    | 'rostrum'
    | 'prayer_wheel'
    | 'telescope'
    | 'heritage_throne'
    | 'chiya_counter'
    | 'showroom_turntable'
    | 'singing_bowl';
  characterId?: CharacterId;
  dialogueQuote?: string;
  rewardCash?: number;
  rewardScore?: number;
}

export interface VsRacerStanding {
  characterId: CharacterId;
  name: string;
  shortName: string;
  accentColor: string;
  isPlayer: boolean;
  position: number; // 1 = 1st, 2 = 2nd, etc.
  lap: number;
  totalLaps: number;
  checkpointIdx: number;
  progressScore: number;
  progressPct: number; // 0 to 100 race completion percentage
  gapMeters: number; // Positive = ahead of rival, negative = behind leader
  finished: boolean;
  finishTimeSec: number | null;
  x: number;
  z: number;
}

export interface VsRaceState {
  active: boolean;
  countdown: number; // 3, 2, 1, 0 (GO)
  totalLaps: number;
  elapsedSec: number;
  finished: boolean;
  winnerId: CharacterId | null;
  winnerName: string | null;
  playerPosition: number;
  totalRacers: number;
  primaryRivalId: CharacterId;
  isDrafting?: boolean;
  draftingTargetName?: string | null;
  nextGateDistMeters?: number;
  standings: VsRacerStanding[];
}

export interface OpenWorldStats {
  speedKmh: number;
  distanceKm: number;
  score: number;
  multiplier: number;
  nitroPercent: number;
  gear: number;
  rpm?: number;
  driftAngleDeg?: number;
  lateralG?: number;
  suspension?: SuspensionTelemetry;
  isBoosting: boolean;
  isDrifting: boolean;
  isDrafting?: boolean;
  boostPadActive?: boolean;
  driftPoints: number;
  airtime: number;
  lastStuntText: string;
  health: number;
  cubesFound: number;
  totalCubes: number;
  district: string;
  timeOfDay: TimeOfDay;
  cameraMode: CameraMode;
  weather: WeatherType;
  vehicleTune: VehicleTune;
  nearMissCount: number;
  radioStation: string;
  isRadioPlaying: boolean;
  raceActive: boolean;
  raceLapTime: number;
  raceCheckpoint: number;
  totalCheckpoints: number;
  playerPos: { x: number; z: number; heading: number };
  isCruising: boolean;
  fps: number;
  playerMode: PlayerMode;
  wantedLevel: number;
  cash: number;
  carScratchDamage: number;
  activeMission: MissionData | null;
  nearVehiclePrompt: string | null;
  gameMode: GameModeType;
  isNearRepairShop: boolean;
  isBeastMode?: boolean;
  beastEnergy?: number;
  isMobileDevice?: boolean;
  isPortrait?: boolean;
  isVirtualLandscape?: boolean;
  isTiltSteering?: boolean;
  // Building Interior Visit & Interactive Hotspots State
  activeBuilding?: BuildingEntrance | null;
  nearBuildingEntrance?: BuildingEntrance | null;
  nearInteriorHotspot?: InteriorHotspot | null;
  activeDialogue?: InteriorHotspot | null;
  // Politician VS Politician Grand Prix State
  vsRace?: VsRaceState | null;
  // GTA Combat & Weapon Stats
  armor?: number;
  activeWeaponId?: 'fists' | 'pistol' | 'smg' | 'shotgun';
  weaponName?: string;
  ammoInMag?: number;
  reserveAmmo?: number;
  isAiming?: boolean;
  hitMarkerActive?: boolean;
}
