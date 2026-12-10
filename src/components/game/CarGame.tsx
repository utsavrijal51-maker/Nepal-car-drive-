import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Flame,
  Shield,
  Trophy,
  Gauge,
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Zap,
  Compass,
  Sun,
  Moon,
  Flag,
  Crosshair,
  Briefcase,
  X,
} from 'lucide-react';
import { soundEngine } from './audioEngine';
import {
  GraphicQuality,
  GRAPHICS_PRESETS,
  CharacterId,
  getCharacterProfile,
  TimeOfDay,
  CarColorPreset,
  OpenWorldStats,
  HoloCollectible,
  CameraMode,
  WeatherType,
  VehicleTune,
  VEHICLE_TUNES,
  CarCustomization,
  DEFAULT_CAR_CUSTOMIZATION,
  PlayerMode,
  GameModeType,
  MissionData,
  BuildingEntrance,
  InteriorHotspot,
  VsRaceState,
} from './gameTypes';
import { SettingsMenu, hslToHex } from './SettingsMenu';
import {
  buildOpenWorldScene,
  BuildingCollider,
  CIRCUIT_CHECKPOINTS,
  SPEED_TRAPS,
  STUNT_RAMPS,
  DISTRICTS,
  MAP_SIZE,
  HALF_MAP,
} from './openWorldMap';
import { GameHud } from './hud/GameHud';
import { LeaderboardModal } from './hud/LeaderboardModal';
import { WiningFreeModal } from './hud/WiningFreeModal';
import { HireDeveloperModal } from './hud/HireDeveloperModal';
import { ApexShowcaseReel } from './hud/ApexShowcaseReel';
import { SeoListModal } from './hud/SeoListModal';
import { GtaMissionModal } from './hud/GtaMissionModal';
import { CharacterSelectModal } from './hud/CharacterSelectModal';
import { PWAInstallButton } from './hud/PWAInstallButton';
import { CharacterAvatar } from './characterAvatar';
import {
  CITY_MISSIONS,
  REPAIR_SHOP_LOCATION,
  MissionBeaconVisual,
} from './missionSystem';
import {
  LeaderboardState,
  LeaderboardCategory,
  RecentRecordEvent,
  loadLeaderboardState,
  recordMetricEvent,
  updateDriverCallsign,
  resetLeaderboardToDefaults,
} from './leaderboardService';
import { TrafficSystem } from './traffic/TrafficSystem';
import { ParticleEffectsManager } from './effects/ParticleEffects';
import { DriftTrailEffect } from './effects/DriftTrailEffect';
import { buildHighGraphicsPlayerCar, VehicleParts } from './playerVehicle';
import { CombatSystem, WeaponId, WEAPON_REGISTRY } from './combat/CombatSystem';
import { EnemyAiManager } from './combat/EnemyAiSystem';
import { MobileLODManager } from './MobileLODManager';
import {
  buildBuildingInteriors,
  InteriorDefinition,
  InteriorsController,
} from './buildingInteriors';
import { VsRacingSystem } from './vsRacingSystem';
import { PoliticianVsRaceModal } from './hud/PoliticianVsRaceModal';

export const COLOR_PRESETS: CarColorPreset[] = [
  {
    id: 'sagarmatha-crimson',
    name: 'Sagarmatha Crimson',
    bodyColor: '#dc143c',
    accentColor: '#f5c542',
    underglowColor: '#ff3355',
    metalness: 0.88,
    roughness: 0.14,
  },
  {
    id: 'phewa-azure',
    name: 'Phewa Azure',
    bodyColor: '#0ea5e9',
    accentColor: '#0369a1',
    underglowColor: '#38bdf8',
    metalness: 0.85,
    roughness: 0.15,
  },
  {
    id: 'marigold-gold',
    name: 'Marigold Gold',
    bodyColor: '#f59e0b',
    accentColor: '#d97706',
    underglowColor: '#fbbf24',
    metalness: 0.92,
    roughness: 0.1,
  },
  {
    id: 'lali-gurans',
    name: 'Lali Gurans Ruby',
    bodyColor: '#e11d48',
    accentColor: '#881337',
    underglowColor: '#fb7185',
    metalness: 0.86,
    roughness: 0.14,
  },
  {
    id: 'mustang-emerald',
    name: 'Mustang Emerald',
    bodyColor: '#10b981',
    accentColor: '#047857',
    underglowColor: '#34d399',
    metalness: 0.88,
    roughness: 0.12,
  },
];

interface CarGameProps {
  isMaximized?: boolean;
  onToggleMaximize?: () => void;
}

export function CarGame({ isMaximized = false, onToggleMaximize }: CarGameProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // UI state - Car starts active in open-world by default
  const [isPlaying, setIsPlaying] = useState(true);
  const [isCruising, setIsCruising] = useState(true);
  const [showSpecsModal, setShowSpecsModal] = useState(false);
  const [showSettingsMenu, setShowSettingsMenu] = useState(false);
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);
  const [showWiningFreeModal, setShowWiningFreeModal] = useState(false);
  const [showHireModal, setShowHireModal] = useState(false);
  const [showShowcaseReel, setShowShowcaseReel] = useState(false);
  const [showSeoListModal, setShowSeoListModal] = useState(false);
  const [startScreenInput, setStartScreenInput] = useState('');
  const typedBufferRef = useRef<string>('');
  const [leaderboard, setLeaderboard] = useState<LeaderboardState>(() => loadLeaderboardState());
  const leaderboardRef = useRef<LeaderboardState>(leaderboard);
  const [recentRecord, setRecentRecord] = useState<RecentRecordEvent | null>(null);
  const [hasUnreadRecord, setHasUnreadRecord] = useState(false);
  const [showRecordToast, setShowRecordToast] = useState(false);
  const recordToastTimerRef = useRef<number | null>(null);
  const [customization, setCustomization] = useState<CarCustomization>(DEFAULT_CAR_CUSTOMIZATION);
  const customizationRef = useRef<CarCustomization>(DEFAULT_CAR_CUSTOMIZATION);
  const [isGameOver, setIsGameOver] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [quality, setQuality] = useState<GraphicQuality>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('apex_nepal_graphics_quality') as GraphicQuality | null;
        if (saved && saved in GRAPHICS_PRESETS) return saved;
      } catch {}
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 840;
      return isTouch ? 'medium' : 'high';
    }
    return 'high';
  });
  const qualityRef = useRef<GraphicQuality>(quality);
  const envTextureRef = useRef<THREE.Texture | null>(null);

  const [selectedCharacterId, setSelectedCharacterId] = useState<CharacterId>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('apex_nepal_character_id') as CharacterId | null;
        if (saved) return saved;
      } catch {}
    }
    return 'balen_shah';
  });
  const selectedCharacterIdRef = useRef<CharacterId>(selectedCharacterId);
  const [showCharacterModal, setShowCharacterModal] = useState(false);
  const [showVsRaceModal, setShowVsRaceModal] = useState(false);
  const [defaultRivalId, setDefaultRivalId] = useState<CharacterId>('chandrababu_naidu');

  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('daylight');
  const [selectedPreset, setSelectedPreset] = useState<CarColorPreset>(COLOR_PRESETS[0]);
  const [screenFlash, setScreenFlash] = useState<string | null>(null);
  const [eventAlert, setEventAlert] = useState<{ title: string; subtitle: string; color: string } | null>(null);

  // Camera, Weather, Tuning & Audio States
  const [cameraMode, setCameraMode] = useState<CameraMode>('chase');
  const [weather, setWeather] = useState<WeatherType>('clear');
  const [vehicleTune, setVehicleTune] = useState<VehicleTune>('hyper');
  const [nearMissCount, setNearMissCount] = useState<number>(0);
  const [radioStation, setRadioStation] = useState<string>('Himalaya Beats 97.6 FM');
  const [isRadioPlaying, setIsRadioPlaying] = useState<boolean>(false);

  // GTA Mechanics: On-Foot Player Mode, Missions, Wanted Stars, Cash & Scratches
  const [playerMode, setPlayerMode] = useState<PlayerMode>('driving');
  const [wantedLevel, setWantedLevel] = useState<number>(0);
  const [cash, setCash] = useState<number>(8500);
  const [carScratchDamage, setCarScratchDamage] = useState<number>(0);
  const [activeMission, setActiveMission] = useState<MissionData | null>(null);
  const [gameMode, setGameMode] = useState<GameModeType>('freeroam');
  const [showMissionModal, setShowMissionModal] = useState<boolean>(false);
  const [isNearRepairShop, setIsNearRepairShop] = useState<boolean>(false);
  const [nearVehiclePrompt, setNearVehiclePrompt] = useState<string | null>(null);

  // BEAST MODE: 1,850 HP Quad-Turbo Overdrive
  const [isBeastMode, setIsBeastMode] = useState<boolean>(false);
  const [beastEnergy, setBeastEnergy] = useState<number>(100);

  // Real-time Open-World Game Stats
  const [stats, setStats] = useState<OpenWorldStats>({
    speedKmh: 58,
    distanceKm: 0,
    score: 0,
    multiplier: 1,
    nitroPercent: 100,
    gear: 2,
    rpm: 3850,
    driftAngleDeg: 0,
    lateralG: 0,
    suspension: { fl: 44, fr: 44, rl: 48, rr: 48 },
    isBoosting: false,
    isDrifting: false,
    driftPoints: 0,
    airtime: 0,
    lastStuntText: '',
    health: 100,
    cubesFound: 0,
    totalCubes: 15,
    district: 'Kathmandu Durbar & Thamel',
    timeOfDay: 'daylight',
    cameraMode: 'chase',
    weather: 'clear',
    vehicleTune: 'hyper',
    nearMissCount: 0,
    radioStation: 'Himalaya Beats 97.6 FM',
    isRadioPlaying: false,
    raceActive: false,
    raceLapTime: 0,
    raceCheckpoint: 0,
    totalCheckpoints: CIRCUIT_CHECKPOINTS.length,
    playerPos: { x: 0, z: 0, heading: 0 },
    isCruising: true,
    fps: 60,
    playerMode: 'driving',
    wantedLevel: 0,
    cash: 8500,
    carScratchDamage: 0,
    activeMission: null,
    nearVehiclePrompt: null,
    gameMode: 'freeroam',
    isNearRepairShop: false,
    isBeastMode: false,
    beastEnergy: 100,
    armor: 100,
    activeWeaponId: 'pistol' as WeaponId,
    weaponName: 'Apex 9mm Tactical',
    ammoInMag: 15,
    reserveAmmo: 90,
    isAiming: false,
    hitMarkerActive: false,
    activeBuilding: null,
    nearBuildingEntrance: null,
    nearInteriorHotspot: null,
    activeDialogue: null,
    vsRace: null,
  });

  const [landmarkBuildings, setLandmarkBuildings] = useState<BuildingEntrance[]>([]);
  const [cubesState, setCubesState] = useState<HoloCollectible[]>([]);
  const [highScore, setHighScore] = useState<number>(() => {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      try {
        const saved = localStorage.getItem('velocity_4k_openworld_high');
        return saved ? parseInt(saved, 10) : 18500;
      } catch {
        return 18500;
      }
    }
    return 18500;
  });

  // Mobile Device & Orientation Detection
  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const [isVirtualLandscape, setIsVirtualLandscape] = useState(false);
  const [isTiltSteering, setIsTiltSteering] = useState(false);
  const [showRotatePrompt, setShowRotatePrompt] = useState(true);

  // Touch & Keyboard inputs (includes proportional analogSteer for thumbstick & gyroscope)
  const activeInput = useRef({
    forward: false,
    backward: false,
    left: false,
    right: false,
    handbrake: false,
    nitro: false,
    fire: false,
    aim: false,
    analogSteer: 0,
  });

  // Open-World Mutable Physics & Engine Reference
  const engineRef = useRef<{
    scene: THREE.Scene | null;
    camera: THREE.PerspectiveCamera | null;
    renderer: THREE.WebGLRenderer | null;
    dirLight: THREE.DirectionalLight | null;
    ambientLight: THREE.AmbientLight | null;
    hemiLight: THREE.HemisphereLight | null;
    playerCar: THREE.Group | null;
    vehicleParts: VehicleParts | null;
    brakeHeat: number;
    wheels: THREE.Mesh[];
    frontWheels: THREE.Mesh[];
    underglowLight: THREE.PointLight | null;
    underglowMesh: THREE.Mesh | null;
    exhaustMeshes: THREE.Mesh[];
    headlights: THREE.SpotLight[];
    carBodyMaterial: THREE.MeshStandardMaterial | null;

    // Open-World Map Data
    colliders: BuildingCollider[];
    cubeMeshes: HoloCollectible[];
    checkpointMeshes: THREE.Group[];
    waterMesh: THREE.Mesh | null;
    roadMaterials: THREE.Material[];
    buildingEntrances: BuildingEntrance[];
    entranceMarkers: THREE.Object3D[];
    interiorsController: InteriorsController | null;
    activeBuilding: BuildingEntrance | null;
    activeInteriorDef: InteriorDefinition | null;
    nearBuildingEntrance: BuildingEntrance | null;
    nearInteriorHotspot: InteriorHotspot | null;
    activeDialogue: InteriorHotspot | null;
    interiorEntryCooldown: number;

    // Advanced Subsystems
    trafficSystem: TrafficSystem | null;
    particleEffects: ParticleEffectsManager | null;
    driftTrail: DriftTrailEffect | null;
    combatSystem: CombatSystem | null;
    enemyAi: EnemyAiManager | null;
    lodManager: MobileLODManager | null;
    vsRacingSystem: VsRacingSystem | null;
    vsRaceState: VsRaceState | null;
    armor: number;
    suspensionBounce: number;
    tireBurnoutTimer: number;

    // 360-Degree Vehicle Kinematics
    posX: number;
    posY: number;
    posZ: number;
    heading: number; // In radians (0 to 2*PI)
    speed: number; // m/s (forward > 0, reverse < 0)
    verticalVelocity: number; // for jumping off ramps
    steerAngle: number;
    driftFactor: number;
    isAirborne: boolean;
    airtimeClock: number;
    isCruising: boolean;

    // Open-world progression
    score: number;
    multiplier: number;
    driftScoreAccum: number;
    currentDriftCombo: number;
    driftGraceTimer: number;
    distance: number;
    nitro: number;
    health: number;
    cubesCollected: number;
    nearMissCount: number;

    // Vehicle tuning & environmental settings
    cameraMode: CameraMode;
    weather: WeatherType;
    vehicleTune: VehicleTune;
    customAccelMult: number;
    customHandlingMult: number;
    customTopSpeedMult: number;
    customBrakingMult: number;
    customSuspensionHeight: number;
    customSuspensionStiffness: number;
    customUnderglowMode: 'solid' | 'pulse' | 'rainbow';
    backfireTimer: number;
    orbitAngle: number;
    orbitPitch: number;
    orbitDistance: number;
    isOrbitDragging: boolean;
    lastPointerX: number;
    lastPointerY: number;
    isSettingsOpen: boolean;
    camShake: number;
    camBank: number;
    boostPadTimer: number;
    isDrafting: boolean;
    wasAccelerating: boolean;
    lastGear: number;

    // Circuit race state
    raceActive: boolean;
    raceCheckpointIdx: number;
    raceStartTime: number;

    // GTA Mechanics & On-Foot
    playerMode: PlayerMode;
    wantedLevel: number;
    cash: number;
    carScratchDamage: number;
    activeMission: MissionData | null;
    gameMode: GameModeType;
    characterAvatar: CharacterAvatar | null;
    missionBeacon: MissionBeaconVisual | null;
    repairBeacon: MissionBeaconVisual | null;
    charX: number;
    charY: number;
    charZ: number;
    charHeading: number;
    charSpeed: number;
    charVerticalVel: number;
    isCharAirborne: boolean;
    doorOpenProgress: number;
    policeEvadeClock: number;
    footstepTimer: number;

    // Beast Mode Overdrive
    isBeastMode: boolean;
    beastTimer: number;
    beastEnergy: number;

    // Camera follow smoothing
    camOffset: THREE.Vector3;
    camLookAt: THREE.Vector3;

    // Loop & Timings
    lastTime: number;
    frameCount: number;
    fpsTimer: number;
    animationFrameId: number | null;
  }>({
    scene: null,
    camera: null,
    renderer: null,
    dirLight: null,
    ambientLight: null,
    hemiLight: null,
    playerCar: null,
    vehicleParts: null,
    brakeHeat: 0,
    wheels: [],
    frontWheels: [],
    underglowLight: null,
    underglowMesh: null,
    exhaustMeshes: [],
    headlights: [],
    carBodyMaterial: null,
    colliders: [],
    cubeMeshes: [],
    checkpointMeshes: [],
    waterMesh: null,
    roadMaterials: [],
    buildingEntrances: [],
    entranceMarkers: [],
    interiorsController: null,
    activeBuilding: null,
    activeInteriorDef: null,
    nearBuildingEntrance: null,
    nearInteriorHotspot: null,
    activeDialogue: null,
    interiorEntryCooldown: 0,
    trafficSystem: null,
    particleEffects: null,
    driftTrail: null,
    combatSystem: null,
    enemyAi: null,
    lodManager: null,
    vsRacingSystem: null,
    vsRaceState: null,
    armor: 100,
    suspensionBounce: 0,
    tireBurnoutTimer: 0,
    posX: 0,
    posY: 0.2,
    posZ: 15,
    heading: 0,
    speed: 18,
    isCruising: true,
    verticalVelocity: 0,
    steerAngle: 0,
    driftFactor: 1,
    isAirborne: false,
    airtimeClock: 0,
    score: 0,
    multiplier: 1,
    driftScoreAccum: 0,
    currentDriftCombo: 0,
    driftGraceTimer: 0,
    distance: 0,
    nitro: 100,
    health: 100,
    cubesCollected: 0,
    nearMissCount: 0,
    cameraMode: 'chase',
    weather: 'clear',
    vehicleTune: 'hyper',
    customAccelMult: 1.0,
    customHandlingMult: 1.0,
    customTopSpeedMult: 1.0,
    customBrakingMult: 1.0,
    customSuspensionHeight: 1.0,
    customSuspensionStiffness: 1.0,
    customUnderglowMode: 'solid',
    backfireTimer: 0,
    orbitAngle: 0,
    orbitPitch: 0.32,
    orbitDistance: 6.4,
    isOrbitDragging: false,
    lastPointerX: 0,
    lastPointerY: 0,
    isSettingsOpen: false,
    camShake: 0,
    camBank: 0,
    boostPadTimer: 0,
    isDrafting: false,
    wasAccelerating: false,
    lastGear: 1,
    raceActive: false,
    raceCheckpointIdx: 0,
    raceStartTime: 0,
    playerMode: 'driving',
    wantedLevel: 0,
    cash: 8500,
    carScratchDamage: 0,
    activeMission: null,
    gameMode: 'freeroam',
    characterAvatar: null,
    missionBeacon: null,
    repairBeacon: null,
    charX: 0,
    charY: 0.2,
    charZ: 15,
    charHeading: 0,
    charSpeed: 0,
    charVerticalVel: 0,
    isCharAirborne: false,
    doorOpenProgress: 0,
    policeEvadeClock: 0,
    footstepTimer: 0,
    isBeastMode: false,
    beastTimer: 0,
    beastEnergy: 100,
    camOffset: new THREE.Vector3(0, 4.2, -9.5),
    camLookAt: new THREE.Vector3(0, 1.2, 8),
    lastTime: typeof performance !== 'undefined' ? performance.now() : Date.now(),
    frameCount: 0,
    fpsTimer: 0,
    animationFrameId: null,
  });

  // Reset Car onto the nearest safe street
  const resetCarPosition = useCallback(() => {
    const e = engineRef.current;
    e.posX = 0;
    e.posY = 0.2;
    e.posZ = 15;
    e.heading = 0;
    e.speed = 18;
    e.isCruising = true;
    e.verticalVelocity = 0;
    e.health = 100;
    if (e.playerCar) {
      e.playerCar.position.set(0, 0.2, 15);
      e.playerCar.rotation.set(0, 0, 0);
    }
    if (e.driftTrail) {
      e.driftTrail.clearTrails();
    }
    setEventAlert({
      title: 'TELEMETRY UNSTUCK & RESET',
      subtitle: 'Vehicle launched onto Central Expressway at 65 km/h',
      color: 'text-cyan-400',
    });
    setTimeout(() => setEventAlert(null), 2500);
  }, []);

  // Camera Mode Switcher [C]
  const toggleCameraMode = useCallback(() => {
    const modes: CameraMode[] = ['chase', 'hood', 'cockpit', 'drone'];
    const nextIdx = (modes.indexOf(engineRef.current.cameraMode) + 1) % modes.length;
    const nextMode = modes[nextIdx];
    engineRef.current.cameraMode = nextMode;
    setCameraMode(nextMode);

    const labels: Record<CameraMode, { title: string; desc: string }> = {
      chase: { title: 'CAMERA: DYNAMIC CHASE', desc: 'Third-person trailing view with high-G drift swing' },
      hood: { title: 'CAMERA: HOOD BUMPER', desc: 'Asphalt-level aerodynamic perspective with raw velocity' },
      cockpit: { title: 'CAMERA: COCKPIT CABIN', desc: 'Driver dash viewpoint looking past the carbon windshield' },
      drone: { title: 'CAMERA: TACTICAL DRONE', desc: 'High-altitude satellite pursuit tracking the district grid' },
      onfoot: { title: 'CAMERA: THIRD-PERSON ON-FOOT', desc: 'Over-the-shoulder tracking pedestrian avatar' },
    };

    setEventAlert({
      title: labels[nextMode].title,
      subtitle: labels[nextMode].desc,
      color: 'text-cyan-400',
    });
    setTimeout(() => setEventAlert(null), 2500);
  }, []);

  // Weather Cycle Switcher [P]
  const toggleWeather = useCallback(() => {
    const weathers: WeatherType[] = ['clear', 'rain', 'fog'];
    const nextIdx = (weathers.indexOf(engineRef.current.weather) + 1) % weathers.length;
    const nextWeather = weathers[nextIdx];
    engineRef.current.weather = nextWeather;
    setWeather(nextWeather);

    // Update Particle System & Road Shaders
    engineRef.current.particleEffects?.setWeather(nextWeather, engineRef.current.roadMaterials);

    const labels: Record<WeatherType, { title: string; desc: string }> = {
      clear: { title: 'WEATHER: HIMALAYAN CLEAR SKY', desc: 'Crisp mountain air & dry high-grip Kathmandu asphalt' },
      rain: { title: 'WEATHER: NEPAL MONSOON DOWNPOUR', desc: 'Heavy monsoon rain, reflective wet streets & slick drift physics' },
      fog: { title: 'WEATHER: KATHMANDU VALLEY MIST', desc: 'Thick morning mountain valley fog rolling down from Nagarkot' },
    };

    setEventAlert({
      title: labels[nextWeather].title,
      subtitle: labels[nextWeather].desc,
      color: nextWeather === 'rain' ? 'text-cyan-300' : nextWeather === 'fog' ? 'text-purple-300' : 'text-amber-300',
    });
    setTimeout(() => setEventAlert(null), 2500);
  }, []);

  // Vehicle Tuning Switcher [U]
  const toggleVehicleTune = useCallback(() => {
    const tunes: VehicleTune[] = ['hyper', 'drift', 'offroad'];
    const nextIdx = (tunes.indexOf(engineRef.current.vehicleTune) + 1) % tunes.length;
    const nextTune = tunes[nextIdx];
    engineRef.current.vehicleTune = nextTune;
    setVehicleTune(nextTune);
    engineRef.current.driftTrail?.setTune(nextTune);

    const cfg = VEHICLE_TUNES[nextTune];
    setEventAlert({
      title: `TUNING SPEC: ${cfg.name.toUpperCase()}`,
      subtitle: `${cfg.tagline} • Top Speed ${cfg.topSpeedKmh} km/h`,
      color: 'text-amber-400',
    });
    setTimeout(() => setEventAlert(null), 3000);
  }, []);

  // Procedural Radio [M]
  const toggleRadio = useCallback(() => {
    const isPlaying = soundEngine.toggleRadio();
    setIsRadioPlaying(isPlaying);
    setEventAlert({
      title: isPlaying ? 'HIMALAYA RADIO: ON AIR' : 'RADIO: POWERED DOWN',
      subtitle: isPlaying ? 'Himalaya Beats 97.6 FM • Kathmandu Valley Frequency' : 'Audio synthesizer standby',
      color: 'text-purple-400',
    });
    setTimeout(() => setEventAlert(null), 2500);
  }, []);

  // Cruise Control Toggle [V]
  const toggleCruise = useCallback(() => {
    const next = !engineRef.current.isCruising;
    engineRef.current.isCruising = next;
    setIsCruising(next);
    soundEngine.playShiftSound();
    setEventAlert({
      title: next ? 'CRUISE CONTROL: ENGAGED' : 'CRUISE CONTROL: DISENGAGED',
      subtitle: next
        ? 'Auto-Cruising at 65 km/h • Steer & Drift freely'
        : 'Manual throttle active • Hold [W] / [GAS] to accelerate',
      color: next ? 'text-emerald-400' : 'text-amber-400',
    });
    setTimeout(() => setEventAlert(null), 2500);
  }, []);

  // Instant Burst Boost
  const handleQuickBoost = useCallback(() => {
    soundEngine.startEngine();
    const e = engineRef.current;
    e.speed = Math.max(e.speed + 14, 28);
    activeInput.current.forward = true;
    setTimeout(() => {
      activeInput.current.forward = false;
    }, 400);
    setEventAlert({
      title: 'RAPID BOOST ENGAGED!',
      subtitle: '+50 km/h burst of velocity down the boulevard',
      color: 'text-cyan-400',
    });
    setTimeout(() => setEventAlert(null), 2000);
  }, []);

  // BEAST MODE: 1,850 HP Quad-Turbo Overdrive Transformation [B]
  const handleToggleBeastMode = useCallback(() => {
    const e = engineRef.current;
    if (e.playerMode !== 'driving') {
      setEventAlert({
        title: 'BEAST OVERDRIVE REQUIRES VEHICLE',
        subtitle: 'Enter your hypercar [E] to engage Beast Mode',
        color: 'text-rose-400',
      });
      setTimeout(() => setEventAlert(null), 2500);
      return;
    }

    if (e.isBeastMode) {
      e.isBeastMode = false;
      e.beastTimer = 0;
      setIsBeastMode(false);
      e.vehicleParts?.setBeastMode(false);
      setEventAlert({
        title: 'BEAST MODE DISENGAGED',
        subtitle: 'Returning to Standard Hypersonic Throttle',
        color: 'text-slate-300',
      });
      setTimeout(() => setEventAlert(null), 2500);
      return;
    }

    if (e.beastEnergy < 20) {
      setEventAlert({
        title: 'BEAST OVERDRIVE DEPLETED',
        subtitle: `Energy: ${Math.round(e.beastEnergy)}% • Drift, jump or shave near-misses to recharge`,
        color: 'text-amber-400',
      });
      setTimeout(() => setEventAlert(null), 2500);
      return;
    }

    // ENGAGE BEAST MODE!
    e.isBeastMode = true;
    e.beastTimer = 16.0;
    setIsBeastMode(true);
    e.vehicleParts?.setBeastMode(true);
    e.multiplier = Math.max(e.multiplier, 4);

    soundEngine.playBeastModeActivation();
    soundEngine.playBeastRoar();
    soundEngine.startEngine();

    // Kinetic launch shockwave & speed boost
    e.speed = Math.max(e.speed + 25, 58);
    activeInput.current.forward = true;
    setTimeout(() => {
      activeInput.current.forward = false;
    }, 500);

    setScreenFlash('rgba(255, 34, 0, 0.55)');
    setTimeout(() => setScreenFlash(null), 350);

    setEventAlert({
      title: '⚡ BEAST OVERDRIVE UNLEASHED! ⚡',
      subtitle: 'Quad-Turbo 1,850 HP • Active Airbrake • Top Speed 465+ km/h • 4X Multiplier!',
      color: 'text-amber-400',
    });
    setTimeout(() => setEventAlert(null), 4000);
  }, []);

  // Exit currently visited Nepal building interior back to street
  const handleExitBuilding = useCallback(() => {
    const e = engineRef.current;
    const b = e.activeBuilding;
    if (!b) return;

    e.interiorsController?.setActiveInterior(null);
    e.activeBuilding = null;
    e.activeInteriorDef = null;
    e.nearBuildingEntrance = b;
    e.nearInteriorHotspot = null;
    e.activeDialogue = null;
    e.interiorEntryCooldown = 0;

    e.charX = b.doorPos.x;
    e.charY = 0.2;
    e.charZ = b.doorPos.z;
    e.charHeading = b.exitHeading;
    e.charSpeed = 0;
    e.charVerticalVel = 0;
    e.isCharAirborne = false;

    if (e.characterAvatar) {
      e.characterAvatar.mesh.visible = true;
      e.characterAvatar.mesh.position.set(e.charX, e.charY, e.charZ);
    }

    if (e.camera) {
      e.camera.position.set(
        e.charX - Math.sin(b.exitHeading) * 3.6,
        2.15,
        e.charZ - Math.cos(b.exitHeading) * 3.6
      );
    }

    soundEngine.playDoorLatchSound(false);
    setEventAlert({
      title: `EXITED ${b.name.toUpperCase()}`,
      subtitle: `${b.district} • Walk to your supercar or visit another building`,
      color: 'text-emerald-300',
    });
    setTimeout(() => setEventAlert(null), 2600);
  }, []);

  const handleDismissDialogue = useCallback(() => {
    engineRef.current.activeDialogue = null;
    setStats((prev) => ({ ...prev, activeDialogue: null }));
  }, []);

  // Interact with Nepali political figure NPCs or landmark hotspots inside buildings
  const handleInteractHotspot = useCallback((customHotspot?: InteriorHotspot) => {
    const e = engineRef.current;
    const spot = customHotspot || e.nearInteriorHotspot;
    if (!spot) return;

    const wonCash = spot.rewardCash ?? 1000;
    const wonScore = spot.rewardScore ?? 1000;
    e.cash += wonCash;
    e.score += wonScore;
    setCash(e.cash);

    soundEngine.playCollectSound();
    soundEngine.playCashRegisterChime();

    // Apply special landmark interior blessings & bonuses
    if (spot.type === 'prayer_wheel') {
      e.health = 100;
      e.nitro = 100;
      e.beastEnergy = 100;
      e.carScratchDamage = 0;
      setCarScratchDamage(0);
      e.vehicleParts?.setScratchDamage(0);
    } else if (spot.type === 'chiya_counter') {
      e.health = 100;
      e.armor = 100;
      e.nitro = 100;
    } else if (spot.type === 'singing_bowl') {
      if (e.wantedLevel > 0) {
        e.wantedLevel = 0;
        setWantedLevel(0);
        soundEngine.setPoliceSiren(false);
      }
      e.health = 100;
    } else if (spot.type === 'showroom_turntable') {
      e.health = 100;
      e.carScratchDamage = 0;
      setCarScratchDamage(0);
      e.vehicleParts?.setScratchDamage(0);
      e.vehicleParts?.repairDeformation();
      setShowSettingsMenu(true);
    }

    e.activeDialogue = spot;
    setStats((prev) => ({
      ...prev,
      cash: e.cash,
      score: e.score,
      health: e.health,
      nitroPercent: Math.round(e.nitro),
      beastEnergy: Math.round(e.beastEnergy),
      wantedLevel: e.wantedLevel,
      activeDialogue: spot,
    }));
  }, []);

  // Enter any Nepal landmark or city building interior on foot
  const handleEnterBuilding = useCallback(
    (entrance: BuildingEntrance, isQuickVisit: boolean = false) => {
      const e = engineRef.current;
      if (!e.interiorsController) return;

      // Stop car smoothly and silence V10 engine while exploring indoors
      e.speed = 0;
      e.isCruising = false;
      setIsCruising(false);
      soundEngine.stopEngine();

      // When quick-visiting from the App Menu, park the player's supercar neatly outside the door
      if (isQuickVisit) {
        const parkX = entrance.doorPos.x + Math.sin(entrance.exitHeading) * 4.6;
        const parkZ = entrance.doorPos.z + Math.cos(entrance.exitHeading) * 4.6;
        e.posX = THREE.MathUtils.clamp(parkX, -(HALF_MAP - 10), HALF_MAP - 10);
        e.posY = 0.2;
        e.posZ = THREE.MathUtils.clamp(parkZ, -(HALF_MAP - 10), HALF_MAP - 10);
        e.heading = entrance.exitHeading;
        if (e.playerCar) {
          e.playerCar.position.set(e.posX, e.posY, e.posZ);
          e.playerCar.rotation.set(0, e.heading, 0);
        }
      }

      const def = e.interiorsController.setActiveInterior(entrance.interiorType);
      if (!def) return;

      e.activeBuilding = entrance;
      e.activeInteriorDef = def;
      e.nearBuildingEntrance = null;
      e.nearInteriorHotspot = null;
      e.activeDialogue = null;
      e.interiorEntryCooldown = 1.6;

      if (e.vehicleParts?.driverFigure) {
        e.vehicleParts.driverFigure.visible = false;
      }

      e.playerMode = 'onfoot';
      e.cameraMode = 'onfoot';
      setPlayerMode('onfoot');
      setCameraMode('onfoot');

      e.charX = def.spawnPos.x;
      e.charY = 0.2;
      e.charZ = def.spawnPos.z;
      e.charHeading = def.spawnPos.heading;
      e.charSpeed = 0;
      e.charVerticalVel = 0;
      e.isCharAirborne = false;

      if (e.characterAvatar) {
        e.characterAvatar.mesh.visible = true;
        e.characterAvatar.mesh.position.set(e.charX, e.charY, e.charZ);
      }

      // Snap camera smoothly inside room bounds so there is no fly-through transition
      if (e.camera) {
        const snapCamX = THREE.MathUtils.clamp(
          def.spawnPos.x - Math.sin(def.spawnPos.heading) * 2.5,
          def.bounds.minX + 0.3,
          def.bounds.maxX - 0.3
        );
        const snapCamZ = THREE.MathUtils.clamp(
          def.spawnPos.z - Math.cos(def.spawnPos.heading) * 2.5,
          def.bounds.minZ + 0.3,
          def.bounds.maxZ - 0.3
        );
        e.camera.position.set(snapCamX, 1.85, snapCamZ);
      }

      soundEngine.playDoorLatchSound(true);
      setEventAlert({
        title: `INSIDE: ${entrance.name.toUpperCase()}`,
        subtitle: `${entrance.subtitle} • Walk around freely or press [F] to Exit`,
        color: 'text-amber-300',
      });
      setTimeout(() => setEventAlert(null), 3400);
    },
    []
  );

  // GTA Enter / Exit Vehicle Animation & Kinematics [E]
  const handleToggleVehicleEntry = useCallback(() => {
    const e = engineRef.current;
    // If currently exploring inside a building, [E] exits back to the street first
    if (e.activeBuilding) {
      handleExitBuilding();
      return;
    }

    if (e.playerMode === 'driving') {
      // Exit Vehicle: stop car, swing scissor door open, spawn character on foot
      e.speed = 0;
      e.isCruising = false;
      setIsCruising(false);
      soundEngine.playDoorLatchSound(true);
      if (e.vehicleParts) {
        e.vehicleParts.setDoorOpen(1.0);
        if (e.vehicleParts.driverFigure) e.vehicleParts.driverFigure.visible = false;
      }

      // Compute character landing coordinates to the left of the car
      const cosH = Math.cos(e.heading);
      const sinH = Math.sin(e.heading);
      e.charX = e.posX - cosH * 1.6 - sinH * 0.3;
      e.charZ = e.posZ + sinH * 1.6 - cosH * 0.3;
      e.charY = 0.2;
      e.charHeading = e.heading + Math.PI / 2;
      e.charSpeed = 0;
      e.charVerticalVel = 0;
      e.isCharAirborne = false;

      if (e.characterAvatar) {
        e.characterAvatar.mesh.visible = true;
        e.characterAvatar.mesh.position.set(e.charX, e.charY, e.charZ);
      }

      // Smoothly swing scissor door shut after stepping out
      setTimeout(() => {
        if (e.vehicleParts) e.vehicleParts.setDoorOpen(0);
        soundEngine.playDoorLatchSound(false);
      }, 500);

      e.playerMode = 'onfoot';
      e.cameraMode = 'onfoot';
      setPlayerMode('onfoot');
      setCameraMode('onfoot');

      setEventAlert({
        title: 'ON-FOOT FREEROAM ACTIVATED',
        subtitle: 'Walk into any glowing building entrance [F] or press [E] to Drive',
        color: 'text-emerald-400',
      });
      setTimeout(() => setEventAlert(null), 3000);
    } else {
      // Enter Vehicle: check proximity to player supercar or nearest traffic car
      const dist = Math.hypot(e.charX - e.posX, e.charZ - e.posZ);
      if (dist < 6.5) {
        soundEngine.playDoorLatchSound(true);
        if (e.vehicleParts) {
          e.vehicleParts.setDoorOpen(1.0);
        }

        setTimeout(() => {
          if (e.characterAvatar) e.characterAvatar.mesh.visible = false;
          if (e.vehicleParts) {
            e.vehicleParts.setDoorOpen(0);
            if (e.vehicleParts.driverFigure) e.vehicleParts.driverFigure.visible = true;
          }
          soundEngine.playDoorLatchSound(false);
          soundEngine.startEngine();
          soundEngine.playStarterMotorIgnition();
        }, 300);

        e.playerMode = 'driving';
        e.cameraMode = 'chase';
        setPlayerMode('driving');
        setCameraMode('chase');

        setEventAlert({
          title: 'APEX HYPERCAR IGNITED!',
          subtitle: 'Twin-Turbo V10 Fired Up • Hold [W] / [GAS] to Launch',
          color: 'text-cyan-400',
        });
        setTimeout(() => setEventAlert(null), 3000);
      } else {
        // Check proximity to an AI traffic vehicle for GTA carjacking
        const nearTraffic = e.trafficSystem?.getNearestVehicle({ x: e.charX, z: e.charZ }, 5.5);
        if (nearTraffic) {
          e.posX = nearTraffic.mesh.position.x;
          e.posZ = nearTraffic.mesh.position.z;
          e.heading = nearTraffic.mesh.rotation.y;
          e.speed = 10;
          soundEngine.playDoorLatchSound(true);
          soundEngine.playTrafficHorn();
          if (e.characterAvatar) e.characterAvatar.mesh.visible = false;
          if (e.vehicleParts) {
            e.vehicleParts.setDoorOpen(0);
            if (e.vehicleParts.driverFigure) e.vehicleParts.driverFigure.visible = true;
          }
          soundEngine.playStarterMotorIgnition();

          e.playerMode = 'driving';
          e.cameraMode = 'chase';
          setPlayerMode('driving');
          setCameraMode('chase');

          if (nearTraffic.type === 'cop') {
            e.wantedLevel = Math.min(5, Math.max(3, e.wantedLevel + 2));
            setWantedLevel(e.wantedLevel);
            soundEngine.setPoliceSiren(true);
          } else {
            e.wantedLevel = Math.min(5, e.wantedLevel + 1);
            setWantedLevel(e.wantedLevel);
          }

          setEventAlert({
            title: `COMMANDEERED ${nearTraffic.type.toUpperCase()}!`,
            subtitle:
              nearTraffic.type === 'cop'
                ? 'Police Interceptor hijacked! 3-Star Heat triggered!'
                : `Seized ${nearTraffic.type} cruiser • Heat increased!`,
            color: nearTraffic.type === 'cop' ? 'text-rose-400 font-bold' : 'text-amber-400',
          });
          setTimeout(() => setEventAlert(null), 3000);
        } else {
          setEventAlert({
            title: 'TOO FAR FROM VEHICLE',
            subtitle: `Walk within 5 meters of your hypercar or any traffic vehicle [E]`,
            color: 'text-rose-400',
          });
          setTimeout(() => setEventAlert(null), 2000);
        }
      }
    }
  }, []);

  // GTA On-Foot Melee Punch [Q]
  const handlePunch = useCallback(() => {
    soundEngine.playPunchWhoosh();
    engineRef.current.characterAvatar?.triggerPunch();
  }, []);

  // Pay 'n' Spray Auto Repair & Repaint Garage
  const handleRepairCar = useCallback(() => {
    const e = engineRef.current;
    e.carScratchDamage = 0;
    e.health = 100;
    e.wantedLevel = 0;
    e.nitro = 100;
    if (e.cash >= 250) {
      e.cash -= 250;
      setCash(e.cash);
    }
    setCarScratchDamage(0);
    setWantedLevel(0);
    if (e.vehicleParts) {
      e.vehicleParts.setScratchDamage(0);
      e.vehicleParts.repairDeformation();
    }
    e.armor = 100;
    soundEngine.playCashRegisterChime();
    soundEngine.playStarterMotorIgnition();
    soundEngine.setPoliceSiren(false);
    setScreenFlash('#f59e0b');
    setTimeout(() => setScreenFlash(null), 400);

    setEventAlert({
      title: 'KATHMANDU CUSTOMS: MINT REPAIR COMPLETE!',
      subtitle: 'Body buffed, frame restored & Armor replenished (-Rs. 250)',
      color: 'text-amber-400',
    });
    setTimeout(() => setEventAlert(null), 3500);
  }, []);

  // Combat Touch & Action Callbacks
  const handleFireTouchStart = useCallback(() => {
    activeInput.current.fire = true;
  }, []);

  const handleFireTouchEnd = useCallback(() => {
    activeInput.current.fire = false;
  }, []);

  const handleToggleAim = useCallback(() => {
    activeInput.current.aim = !activeInput.current.aim;
    engineRef.current.combatSystem?.setIsAiming(activeInput.current.aim);
  }, []);

  const handleCycleWeapon = useCallback(() => {
    engineRef.current.combatSystem?.cycleWeapon(1);
    const actDef = engineRef.current.combatSystem?.getActiveWeapon();
    if (actDef) {
      setEventAlert({
        title: `WEAPON: ${actDef.name.toUpperCase()}`,
        subtitle: `${actDef.category.toUpperCase()} • Damage ${actDef.damage} • Range ${actDef.range}m`,
        color: 'text-amber-400',
      });
      setTimeout(() => setEventAlert(null), 1800);
    }
  }, []);

  const handleReload = useCallback(() => {
    engineRef.current.combatSystem?.startReload();
  }, []);

  const handleJoystickMove = useCallback((normX: number, normY: number) => {
    const deadzone = 0.08;
    const isDriving = engineRef.current.playerMode === 'driving';
    // Smooth proportional sideways steering (-1 right .. +1 left)
    activeInput.current.analogSteer = Math.abs(normX) > deadzone ? -Math.max(-1, Math.min(1, normX)) : 0;
    activeInput.current.left = normX < -0.28;
    activeInput.current.right = normX > 0.28;
    // In on-foot mode joystick also drives forward/backward walking; in driving mode keep gas/brake controlled by pedals
    if (!isDriving) {
      activeInput.current.forward = normY < -deadzone;
      activeInput.current.backward = normY > deadzone;
    }
  }, []);

  const handleJoystickEnd = useCallback(() => {
    activeInput.current.analogSteer = 0;
    activeInput.current.left = false;
    activeInput.current.right = false;
    if (engineRef.current.playerMode !== 'driving') {
      activeInput.current.forward = false;
      activeInput.current.backward = false;
    }
  }, []);

  // Start GTA Syndicate Mission
  const handleStartMission = useCallback((missionId: string) => {
    const template = CITY_MISSIONS.find((m) => m.id === missionId);
    if (!template) return;

    const mission: MissionData = {
      ...template,
      status: 'active',
      progress: 0,
      timeRemainingSec: template.timeLimitSec,
    };

    const e = engineRef.current;
    e.activeMission = mission;
    setActiveMission(mission);
    setShowMissionModal(false);

    soundEngine.playMissionJingle('accept');
    if (e.missionBeacon) {
      e.missionBeacon.setLocation(mission.targetPos.x, mission.targetPos.z, 0x00f0ff);
    }

    if (mission.id === 'most_wanted') {
      e.wantedLevel = 3;
      setWantedLevel(3);
      soundEngine.setPoliceSiren(true);
    }

    // Spawn Hostile Syndicate Gang Squad at mission objective location
    if (mission.objectiveType === 'eliminate_targets' || mission.objectiveType === 'driveby_hit') {
      e.enemyAi?.spawnGangSquad(mission.targetPos.x, mission.targetPos.z, mission.targetProgress, true);
    }

    setEventAlert({
      title: `OPERATION: ${mission.title.toUpperCase()}`,
      subtitle: `${mission.tagline} • Target: ${mission.targetPos.name}`,
      color: 'text-cyan-400',
    });
    setTimeout(() => setEventAlert(null), 3500);
  }, []);

  // Abort Active Mission
  const handleCancelMission = useCallback(() => {
    const e = engineRef.current;
    e.activeMission = null;
    setActiveMission(null);
    if (e.missionBeacon) e.missionBeacon.hide();
    soundEngine.playMissionJingle('fail');
    setEventAlert({
      title: 'MISSION ABORTED',
      subtitle: 'Operation cancelled • Return to Free Roam',
      color: 'text-rose-400',
    });
    setTimeout(() => setEventAlert(null), 2500);
  }, []);

  // Switch Game Mode
  const handleSelectGameMode = useCallback((mode: GameModeType) => {
    const e = engineRef.current;
    e.gameMode = mode;
    setGameMode(mode);
    setShowMissionModal(false);

    if (mode === 'police_chase') {
      e.wantedLevel = 4;
      setWantedLevel(4);
      soundEngine.setPoliceSiren(true);
      setEventAlert({
        title: 'POLICE PURSUIT MODE ENGAGED!',
        subtitle: '4-STAR HEAT • Interceptors dispatched! Evade at all costs',
        color: 'text-red-400',
      });
    } else if (mode === 'heist_mission') {
      handleStartMission('neon_heist');
    } else if (mode === 'freeroam') {
      e.wantedLevel = 0;
      setWantedLevel(0);
      soundEngine.setPoliceSiren(false);
      setEventAlert({
        title: 'GTA FREE ROAM MODE',
        subtitle: 'Open City Exploration • Drive, Drift & Explore on foot',
        color: 'text-cyan-400',
      });
    } else if (mode === 'beast_mayhem') {
      e.wantedLevel = 3;
      setWantedLevel(3);
      soundEngine.setPoliceSiren(true);
      handleToggleBeastMode();
      setEventAlert({
        title: '⚡ BEAST MAYHEM UNLEASHED! ⚡',
        subtitle: '1,850 HP Quad-Turbo Overdrive • Demolish roadblocks • 4X Multiplier!',
        color: 'text-amber-400 font-black',
      });
    }
    setTimeout(() => setEventAlert(null), 3000);
  }, [handleStartMission, handleToggleBeastMode]);

  // Atmosphere & Dynamic Lighting Target Refs (prevents WebGL scene rebuild on toggle)
  const timeOfDayRef = useRef<TimeOfDay>(timeOfDay);
  const highScoreRef = useRef<number>(highScore);
  useEffect(() => {
    highScoreRef.current = highScore;
  }, [highScore]);

  useEffect(() => {
    leaderboardRef.current = leaderboard;
  }, [leaderboard]);

  const recordLeaderboardMilestone = useCallback(
    (category: LeaderboardCategory, value: number, posX: number, posZ: number) => {
      const currentDist =
        DISTRICTS.find(
          (d) =>
            posX >= d.bounds.minX &&
            posX <= d.bounds.maxX &&
            posZ >= d.bounds.minZ &&
            posZ <= d.bounds.maxZ
        )?.name || 'Kathmandu Durbar & Thamel';

      const engine = engineRef.current;
      const result = recordMetricEvent(leaderboardRef.current, {
        category,
        value,
        district: currentDist,
        vehicleTune: engine.vehicleTune || 'hyper',
        timeOfDay: timeOfDayRef.current,
        weather: engine.weather || 'clear',
      });
      leaderboardRef.current = result.nextState;
      setLeaderboard(result.nextState);

      if (result.isNewPersonalBest && result.recordEvent) {
        setRecentRecord(result.recordEvent);
        setHasUnreadRecord(true);
        setShowRecordToast(true);
        if (recordToastTimerRef.current) {
          window.clearTimeout(recordToastTimerRef.current);
        }
        recordToastTimerRef.current = window.setTimeout(() => {
          setShowRecordToast(false);
        }, 5500);
      }

      return result;
    },
    []
  );

  const handleOpenLeaderboard = useCallback(() => {
    setShowLeaderboardModal(true);
    setHasUnreadRecord(false);
    setShowRecordToast(false);
  }, []);

  const handleUpdateCallsign = useCallback((newName: string) => {
    const next = updateDriverCallsign(leaderboardRef.current, newName);
    leaderboardRef.current = next;
    setLeaderboard(next);
  }, []);

  const handleResetLeaderboard = useCallback(() => {
    const next = resetLeaderboardToDefaults(leaderboardRef.current.driverCallsign);
    leaderboardRef.current = next;
    setLeaderboard(next);
    setRecentRecord(null);
    setHasUnreadRecord(false);
    setShowRecordToast(false);
    highScoreRef.current = 18500;
    setHighScore(18500);
  }, []);

  // Dynamic SEO Document Title & OpenGraph / Twitter Meta Sync
  useEffect(() => {
    const modeLabel = timeOfDay === 'daylight' ? 'Himalayan Daylight' : 'Kathmandu Night';
    const nextTitle = `Apex Horizon: Nepal 4K – 3D Open-World Car Game | ${stats.district}`;
    document.title = nextTitle;

    const descContent = `Play Apex Horizon: Nepal 4K free online at wining.free. Explore ${stats.district} in ${modeLabel} with Boudhanath Stupa, Dharahara, Phewa Lake, live RPM audio & telemetry.`;
    const metaDesc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', descContent);
    const ogTitle = document.querySelector<HTMLMetaElement>('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', nextTitle);
    const ogDesc = document.querySelector<HTMLMetaElement>('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', descContent);
  }, [stats.district, timeOfDay]);

  // Check for search queries or hashtags matching "apexhorizon" on page arrival
  useEffect(() => {
    try {
      const searchParams = new URLSearchParams(window.location.search);
      const q = (searchParams.get('q') || searchParams.get('search') || window.location.hash || '').toLowerCase();
      if (q.includes('apexhorizon') || q.includes('apex') || q.includes('horizon') || q.includes('nepal')) {
        setEventAlert({
          title: '🇳🇵 APEX HORIZON: NEPAL 4K',
          subtitle: 'Welcome to the 3D Himalayan Valley! Drive Kathmandu, Pokhara & Prithvi Highway.',
          color: 'text-rose-400 font-bold',
        });
        setTimeout(() => setEventAlert(null), 4500);
      }
    } catch (_) {}
  }, []);

  // Atmosphere Settings (Immediate & Target Application)
  const applyAtmosphere = useCallback((time: TimeOfDay) => {
    timeOfDayRef.current = time;
    const engine = engineRef.current;
    if (!engine.scene || !engine.dirLight || !engine.ambientLight) return;

    if (time === 'midnight') {
      // Kathmandu Valley Starlit Night
      engine.scene.background = new THREE.Color(0x080e1e);
      if (engine.scene.fog) {
        (engine.scene.fog as THREE.FogExp2).color.set(0x0b1328);
        (engine.scene.fog as THREE.FogExp2).density = 0.0024;
      }
      engine.ambientLight.color.set(0x1e293b);
      engine.ambientLight.intensity = 0.85;
      engine.dirLight.color.set(0x93c5fd);
      engine.dirLight.intensity = 1.15;
      engine.dirLight.position.set(75, 110, -60);
      if (engine.renderer) engine.renderer.toneMappingExposure = 1.18;
      if (engine.waterMesh) {
        (engine.waterMesh.material as THREE.MeshStandardMaterial).color.set(0x052038);
      }
      engine.headlights.forEach((h) => (h.intensity = 5.2));
      if (engine.underglowLight) engine.underglowLight.intensity = 3.0;
    } else if (time === 'sunset') {
      // Himalayan Golden Hour Sunset Alpenglow ('sunset')
      engine.scene.background = new THREE.Color(0xc2410c);
      if (engine.scene.fog) {
        (engine.scene.fog as THREE.FogExp2).color.set(0xea580c);
        (engine.scene.fog as THREE.FogExp2).density = 0.0016;
      }
      engine.ambientLight.color.set(0xfed7aa);
      engine.ambientLight.intensity = 1.25;
      engine.dirLight.color.set(0xff9e44);
      engine.dirLight.intensity = 2.6;
      engine.dirLight.position.set(-75, 85, 65);
      if (engine.renderer) engine.renderer.toneMappingExposure = 1.26;
      if (engine.waterMesh) {
        (engine.waterMesh.material as THREE.MeshStandardMaterial).color.set(0x0369a1);
      }
      engine.headlights.forEach((h) => (h.intensity = 2.8));
      if (engine.underglowLight) engine.underglowLight.intensity = 2.2;
    } else {
      // Crisp Himalayan Daylight ('daylight')
      engine.scene.background = new THREE.Color(0x64b5f6);
      if (engine.scene.fog) {
        (engine.scene.fog as THREE.FogExp2).color.set(0xa7d8f9);
        (engine.scene.fog as THREE.FogExp2).density = 0.0012;
      }
      engine.ambientLight.color.set(0xdbeafe);
      engine.ambientLight.intensity = 1.6;
      engine.dirLight.color.set(0xfff6e0);
      engine.dirLight.intensity = 2.8;
      engine.dirLight.position.set(45, 185, 55);
      if (engine.renderer) engine.renderer.toneMappingExposure = 1.24;
      if (engine.waterMesh) {
        (engine.waterMesh.material as THREE.MeshStandardMaterial).color.set(0x0284c7);
      }
      engine.headlights.forEach((h) => (h.intensity = 0.5));
      if (engine.underglowLight) engine.underglowLight.intensity = 0.8;
    }
  }, []);

  // Time of Day Toggle [T] - Cycles Himalayan Daylight -> Golden Hour Alpenglow -> Kathmandu Night
  const toggleTimeOfDay = useCallback(() => {
    setTimeOfDay((curr) => {
      const nextTime: TimeOfDay =
        curr === 'daylight' ? 'sunset' : curr === 'sunset' ? 'midnight' : 'daylight';
      timeOfDayRef.current = nextTime;
      setEventAlert({
        title:
          nextTime === 'daylight'
            ? 'LIGHTING: HIMALAYAN DAYLIGHT'
            : nextTime === 'sunset'
            ? 'LIGHTING: HIMALAYAN GOLDEN HOUR'
            : 'LIGHTING: KATHMANDU NIGHT',
        subtitle:
          nextTime === 'daylight'
            ? 'Crisp alpine sunshine • Snow-capped Everest & Machhapuchhre panoramic skyline'
            : nextTime === 'sunset'
            ? 'Golden alpenglow on Annapurna & Everest • Warm clearcoat supercar reflections'
            : 'Moonlit Himalayan silhouettes • Glowing Stupa lamps & xenon high-beams',
        color:
          nextTime === 'daylight'
            ? 'text-amber-300'
            : nextTime === 'sunset'
            ? 'text-orange-400'
            : 'text-cyan-400',
      });
      setTimeout(() => setEventAlert(null), 2800);
      return nextTime;
    });
  }, []);

  // Automotive Horn [H]
  const handleHonkHorn = useCallback(() => {
    soundEngine.startEngine();
    soundEngine.playTrafficHorn();
    setEventAlert({
      title: 'HORN SOUNDED [H]',
      subtitle: 'Resonating across metropolitan district',
      color: 'text-amber-300',
    });
    setTimeout(() => setEventAlert(null), 1800);
  }, []);

  // Responsive Mobile Device & Screen Orientation Watcher
  useEffect(() => {
    const handleDeviceCheck = () => {
      const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const isNarrow = window.innerWidth <= 840;
      setIsMobileDevice(hasTouch || isNarrow);
      setIsPortrait(window.innerHeight > window.innerWidth);
    };

    handleDeviceCheck();
    window.addEventListener('resize', handleDeviceCheck);
    window.addEventListener('orientationchange', handleDeviceCheck);
    return () => {
      window.removeEventListener('resize', handleDeviceCheck);
      window.removeEventListener('orientationchange', handleDeviceCheck);
    };
  }, []);

  // Mobile Device Orientation Gyroscope Tilt Steering
  useEffect(() => {
    if (!isTiltSteering) return;

    const handleDeviceTilt = (e: DeviceOrientationEvent) => {
      const isLandscape = window.innerWidth > window.innerHeight;
      const tilt = isLandscape ? (e.beta ?? 0) : (e.gamma ?? 0);
      const deadzone = 3.5;

      if (Math.abs(tilt) <= deadzone) {
        activeInput.current.analogSteer = 0;
        activeInput.current.left = false;
        activeInput.current.right = false;
      } else {
        const clamped = Math.max(-28, Math.min(28, tilt));
        // Negative tilt = steer left (+1), positive tilt = steer right (-1)
        activeInput.current.analogSteer = -clamped / 28;
        activeInput.current.left = false;
        activeInput.current.right = false;
      }
    };

    window.addEventListener('deviceorientation', handleDeviceTilt);
    return () => {
      window.removeEventListener('deviceorientation', handleDeviceTilt);
      activeInput.current.analogSteer = 0;
      activeInput.current.left = false;
      activeInput.current.right = false;
    };
  }, [isTiltSteering]);

  // Mobile Toggle Tilt Steering Callback (with iOS permission flow)
  const handleToggleTiltSteering = useCallback(() => {
    if (!isTiltSteering && typeof (DeviceOrientationEvent as unknown as { requestPermission?: () => Promise<string> })?.requestPermission === 'function') {
      (DeviceOrientationEvent as unknown as { requestPermission: () => Promise<string> }).requestPermission()
        .then((permissionState: string) => {
          if (permissionState === 'granted') {
            setIsTiltSteering(true);
            setEventAlert({
              title: 'TILT STEERING ACTIVE',
              subtitle: 'Tilt phone left & right to steer',
              color: 'text-emerald-300',
            });
            setTimeout(() => setEventAlert(null), 2200);
          }
        })
        .catch(() => {});
    } else {
      setIsTiltSteering((prev) => {
        const next = !prev;
        setEventAlert({
          title: next ? 'TILT STEERING ACTIVE' : 'TILT STEERING OFF',
          subtitle: next ? 'Tilt phone left & right to steer' : 'Using on-screen steering pads',
          color: next ? 'text-emerald-300' : 'text-slate-300',
        });
        setTimeout(() => setEventAlert(null), 2000);
        return next;
      });
    }
  }, [isTiltSteering]);

  // Mobile Toggle Screen Rotation / Fullscreen
  const handleToggleRotateScreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
      const screenAny = screen as unknown as { orientation?: { lock?: (mode: string) => Promise<void> } };
      if (screenAny?.orientation?.lock) {
        await screenAny.orientation.lock('landscape');
        setIsVirtualLandscape(true);
      } else {
        setIsVirtualLandscape((prev) => !prev);
      }
    } catch (_) {
      setIsVirtualLandscape((prev) => !prev);
    }
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') {
        if (e.code === 'Escape') {
          (document.activeElement as HTMLElement)?.blur();
        }
        return;
      }

      // Dynamic keystroke buffer to detect when "apexhorizon", "wining.free", "hire", or "list" is written
      if (e.key && e.key.length === 1) {
        typedBufferRef.current = (typedBufferRef.current + e.key.toLowerCase()).slice(-35);
        const buf = typedBufferRef.current;
        if (buf.includes('apexhorizon') || buf.includes('apex horizon') || buf.includes('apex')) {
          setShowSeoListModal(true);
          soundEngine.playCollectSound();
          setEventAlert({
            title: '🔍 SEARCH MATCH: APEXHORIZON',
            subtitle: 'Apex Horizon 4K Feature Directory & Online 3D Simulator Loaded!',
            color: 'text-cyan-400 font-bold',
          });
          setTimeout(() => setEventAlert(null), 3500);
          typedBufferRef.current = '';
        } else if (buf.includes('wining.free') || buf.includes('wining free') || buf.includes('winingfree')) {
          setShowWiningFreeModal(true);
          soundEngine.playCollectSound();
          typedBufferRef.current = '';
        } else if (buf.includes('hire') || buf.includes('utsav')) {
          setShowHireModal(true);
          typedBufferRef.current = '';
        } else if (buf.includes('reel') || buf.includes('trailer') || buf.includes('video') || buf.includes('promo')) {
          setShowShowcaseReel(true);
          typedBufferRef.current = '';
        } else if (buf.includes('seo') || buf.includes('list') || buf.includes('dir')) {
          setShowSeoListModal(true);
          typedBufferRef.current = '';
        }
      }

      soundEngine.startEngine();
      if (['ArrowUp', 'KeyW'].includes(e.code)) {
        activeInput.current.forward = true;
        if (!isPlaying && !isGameOver) startGame();
      }
      if (['ArrowDown', 'KeyS'].includes(e.code)) activeInput.current.backward = true;
      if (['ArrowLeft', 'KeyA'].includes(e.code)) activeInput.current.left = true;
      if (['ArrowRight', 'KeyD'].includes(e.code)) activeInput.current.right = true;
      if (['Space'].includes(e.code)) activeInput.current.handbrake = true;
      if (['ShiftLeft', 'ShiftRight'].includes(e.code)) activeInput.current.nitro = true;
      if (e.code === 'KeyH') handleHonkHorn();
      if (e.code === 'KeyV') toggleCruise();
      if (e.code === 'KeyR') resetCarPosition();
      if (e.code === 'KeyT') toggleTimeOfDay();
      if (e.code === 'KeyC') toggleCameraMode();
      if (e.code === 'KeyP') toggleWeather();
      if (e.code === 'KeyK') setShowSeoListModal((prev) => !prev);
      if (e.code === 'KeyL') {
        setShowLeaderboardModal((prev) => {
          const next = !prev;
          if (next) {
            setHasUnreadRecord(false);
            setShowRecordToast(false);
          }
          return next;
        });
      }
      if (e.code === 'KeyU' || e.code === 'KeyO') setShowSettingsMenu((prev) => !prev);
      if (e.code === 'KeyF') {
        if (engineRef.current.activeBuilding) {
          handleExitBuilding();
        } else if (engineRef.current.nearBuildingEntrance) {
          handleEnterBuilding(engineRef.current.nearBuildingEntrance);
        } else {
          setShowShowcaseReel((prev) => !prev);
        }
      }
      if (e.code === 'KeyE') handleToggleVehicleEntry();
      if (e.code === 'KeyM') setShowMissionModal((prev) => !prev);
      if (e.code === 'KeyQ') handlePunch();
      if (e.code === 'KeyB') handleToggleBeastMode();
      // Weapon Selection & Combat Keys
      if (e.code === 'Digit1') engineRef.current.combatSystem?.selectWeapon('fists');
      if (e.code === 'Digit2') engineRef.current.combatSystem?.selectWeapon('pistol');
      if (e.code === 'Digit3') engineRef.current.combatSystem?.selectWeapon('smg');
      if (e.code === 'Digit4') engineRef.current.combatSystem?.selectWeapon('shotgun');
      if (e.code === 'KeyG') {
        if (engineRef.current.activeBuilding && engineRef.current.nearInteriorHotspot) {
          handleInteractHotspot(engineRef.current.nearInteriorHotspot);
        } else {
          handleCycleWeapon();
        }
      }
      if (e.code === 'KeyX') handleReload();
      if (e.code === 'KeyZ') handleToggleAim();
      if (e.code === 'Enter') {
        if (engineRef.current.activeBuilding && engineRef.current.nearInteriorHotspot) {
          handleInteractHotspot(engineRef.current.nearInteriorHotspot);
        } else {
          activeInput.current.fire = true;
        }
      }

      if (e.code === 'KeyJ') setShowVsRaceModal((prev) => !prev);

      if (e.code === 'Escape') {
        engineRef.current.activeDialogue = null;
        setShowSettingsMenu(false);
        setShowLeaderboardModal(false);
        setShowWiningFreeModal(false);
        setShowHireModal(false);
        setShowShowcaseReel(false);
        setShowMissionModal(false);
        setShowSeoListModal(false);
        setShowCharacterModal(false);
        setShowVsRaceModal(false);
      }
      if (e.code === 'KeyN') toggleRadio();
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (['ArrowUp', 'KeyW'].includes(e.code)) activeInput.current.forward = false;
      if (['ArrowDown', 'KeyS'].includes(e.code)) activeInput.current.backward = false;
      if (['ArrowLeft', 'KeyA'].includes(e.code)) activeInput.current.left = false;
      if (['ArrowRight', 'KeyD'].includes(e.code)) activeInput.current.right = false;
      if (['Space'].includes(e.code)) activeInput.current.handbrake = false;
      if (['ShiftLeft', 'ShiftRight'].includes(e.code)) activeInput.current.nitro = false;
      if (e.code === 'Enter') activeInput.current.fire = false;
    };

    const handleMouseDown = (e: MouseEvent) => {
      const activeTag = (e.target as HTMLElement)?.tagName;
      if (activeTag === 'BUTTON' || activeTag === 'INPUT') return;
      if (e.button === 0) {
        activeInput.current.fire = true;
      } else if (e.button === 2) {
        e.preventDefault();
        handleToggleAim();
      }
    };

    const handleMouseUp = (e: MouseEvent) => {
      if (e.button === 0) activeInput.current.fire = false;
    };

    const handleContextMenu = (e: MouseEvent) => {
      if ((e.target as HTMLElement)?.tagName !== 'INPUT') {
        e.preventDefault();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('contextmenu', handleContextMenu);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('contextmenu', handleContextMenu);
    };
  }, [
    isPlaying,
    isGameOver,
    handleHonkHorn,
    resetCarPosition,
    toggleCameraMode,
    toggleWeather,
    toggleVehicleTune,
    toggleRadio,
    toggleCruise,
    toggleTimeOfDay,
    handleEnterBuilding,
    handleExitBuilding,
    handleToggleVehicleEntry,
  ]);

  // Audio Toggle
  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    soundEngine.setMuted(next);
  };

  // Apply Low-End / Balanced / High-End / Ultra 4K graphics dynamically without resetting WebGL
  const applyGraphicsQualityToEngine = useCallback((nextQuality: GraphicQuality) => {
    const preset = GRAPHICS_PRESETS[nextQuality] || GRAPHICS_PRESETS.medium;
    const e = engineRef.current;
    const container = containerRef.current;

    if (e.lodManager) {
      e.lodManager.applyQualityPreset(nextQuality);
    }

    if (e.renderer && e.camera && container) {
      const width = container.clientWidth || window.innerWidth || 800;
      const height = container.clientHeight || window.innerHeight || 500;
      const baseRatio = window.devicePixelRatio || 1;
      const targetDpr = Math.min(baseRatio, preset.pixelRatioCap);

      e.renderer.setPixelRatio(targetDpr);
      e.renderer.shadowMap.enabled = preset.shadowsEnabled;
      e.renderer.shadowMap.type = preset.softShadows
        ? THREE.PCFSoftShadowMap
        : THREE.BasicShadowMap;
      e.renderer.shadowMap.needsUpdate = true;
      e.renderer.toneMappingExposure = preset.toneMappingExposure;
      e.renderer.setSize(width, height, false);

      e.camera.aspect = width / height;
      e.camera.far = preset.cameraFar;
      e.camera.updateProjectionMatrix();
    }

    if (e.dirLight) {
      e.dirLight.castShadow = preset.shadowsEnabled;
      const isMobileGpu =
        typeof window !== 'undefined' &&
        ('ontouchstart' in window || navigator.maxTouchPoints > 0 || window.innerWidth < 840);
      const mapSize = isMobileGpu
        ? Math.min(preset.shadowMapSize, 2048)
        : preset.shadowMapSize;
      if (
        e.dirLight.shadow.mapSize.width !== mapSize ||
        e.dirLight.shadow.mapSize.height !== mapSize
      ) {
        e.dirLight.shadow.mapSize.set(mapSize, mapSize);
        if (e.dirLight.shadow.map) {
          e.dirLight.shadow.map.dispose();
          e.dirLight.shadow.map = null;
        }
      }
      e.dirLight.shadow.needsUpdate = true;
    }

    if (e.scene) {
      if (preset.enableEnvironmentMap && envTextureRef.current) {
        e.scene.environment = envTextureRef.current;
        e.scene.environmentIntensity = preset.environmentIntensity;
      } else {
        e.scene.environment = null;
        e.scene.environmentIntensity = 0;
      }
    }

    if (e.vehicleParts) {
      e.vehicleParts.headlights.forEach((spot) => {
        spot.castShadow = preset.headlightShadows;
      });
      if (e.vehicleParts.underglowLight) {
        e.vehicleParts.underglowLight.visible = preset.enableUnderglowLight;
      }
    }

    e.trafficSystem?.setGraphicsTier(preset.maxVisibleTraffic, preset.trafficLODDistance);
    e.particleEffects?.setQualityScale(preset.particleDensity);
  }, []);

  const handleChangeQuality = useCallback(
    (nextQuality: GraphicQuality) => {
      qualityRef.current = nextQuality;
      setQuality(nextQuality);
      try {
        localStorage.setItem('apex_nepal_graphics_quality', nextQuality);
      } catch {}
      applyGraphicsQualityToEngine(nextQuality);
      const cfg = GRAPHICS_PRESETS[nextQuality];
      setEventAlert({
        title: `GRAPHICS: ${cfg.label.toUpperCase()}`,
        subtitle: cfg.tagline,
        color: nextQuality === 'low' ? 'text-emerald-300' : 'text-amber-300',
      });
      setTimeout(() => setEventAlert(null), 2400);
    },
    [applyGraphicsQualityToEngine]
  );

  // Switch Playable Nepali Character Live (On-Foot Avatar + Seated Cockpit Driver)
  const handleSelectCharacter = useCallback((id: CharacterId) => {
    selectedCharacterIdRef.current = id;
    setSelectedCharacterId(id);
    try {
      localStorage.setItem('apex_nepal_character_id', id);
    } catch {}
    const profile = getCharacterProfile(id);
    engineRef.current.characterAvatar?.setCharacter(profile);
    engineRef.current.vehicleParts?.setDriverCharacter(profile);
    setEventAlert({
      title: `CHARACTER: ${profile.name.toUpperCase()}`,
      subtitle: `${profile.role} · ${profile.attireLabel}`,
      color: 'text-amber-300',
    });
    setTimeout(() => setEventAlert(null), 2600);
  }, []);

  // Launch Politician VS Politician 3D Grand Prix Race (e.g. Y. S. Jagan vs. Chandrababu Naidu)
  const handleStartVsRace = useCallback(
    (playerCharId: CharacterId, rivalCharIds: CharacterId[], totalLaps: number) => {
      const e = engineRef.current;

      // If currently exploring inside a building, exit back to the city avenue first
      if (e.activeBuilding) {
        e.interiorsController?.setActiveInterior(null);
        e.activeBuilding = null;
        e.activeInteriorDef = null;
        e.nearBuildingEntrance = null;
        e.nearInteriorHotspot = null;
        e.activeDialogue = null;
      }

      // Ensure player is seated inside their supercar in chase view
      e.playerMode = 'driving';
      if (e.cameraMode === 'onfoot') {
        e.cameraMode = 'chase';
        setCameraMode('chase');
      }
      setPlayerMode('driving');
      if (e.characterAvatar) {
        e.characterAvatar.mesh.visible = false;
      }
      if (e.vehicleParts?.driverFigure) {
        e.vehicleParts.driverFigure.visible = true;
      }

      // Apply selected player character & primary rival
      handleSelectCharacter(playerCharId);
      const firstRival = rivalCharIds[0] || (playerCharId === 'ys_jagan' ? 'chandrababu_naidu' : 'ys_jagan');
      setDefaultRivalId(firstRival);

      // Line up Player 1 supercar at the left starting grid slot facing North (+Z) toward Gate 1
      e.posX = -2.4;
      e.posY = 0.2;
      e.posZ = 12;
      e.heading = 0;
      e.speed = 0;
      e.steerAngle = 0;
      e.verticalVelocity = 0;
      e.isAirborne = false;
      e.isCruising = false;
      setIsCruising(false);
      e.health = 100;
      e.nitro = 100;

      if (e.playerCar) {
        e.playerCar.position.set(e.posX, e.posY, e.posZ);
        e.playerCar.rotation.set(0, 0, 0);
      }
      if (e.camera) {
        e.camera.position.set(-2.4, 4.0, 2.5);
        e.camera.lookAt(0, 1.4, 24);
      }
      if (e.driftTrail) {
        e.driftTrail.clearTrails();
      }

      const initialVs = e.vsRacingSystem?.startVsRace(playerCharId, rivalCharIds, totalLaps) || null;
      e.vsRaceState = initialVs;
      e.raceActive = true;
      e.raceCheckpointIdx = 0;
      e.raceStartTime = performance.now();

      soundEngine.startEngine();
      soundEngine.playMenuTick(1.1);

      const p1Prof = getCharacterProfile(playerCharId);
      const rivalProf = getCharacterProfile(firstRival);
      setEventAlert({
        title: `🏁 ${p1Prof.shortName.toUpperCase()} VS. ${rivalProf.shortName.toUpperCase()} 🏁`,
        subtitle: `${totalLaps}-Lap Grand Prix • Hold GAS [W] to launch on GO!`,
        color: 'text-amber-300',
      });
      setTimeout(() => setEventAlert(null), 3500);
    },
    [handleSelectCharacter]
  );

  const handleStopVsRace = useCallback(() => {
    const e = engineRef.current;
    e.vsRacingSystem?.stopRace();
    e.vsRaceState = null;
    e.raceActive = false;
    setStats((prev) => ({ ...prev, vsRace: null, raceActive: false }));
    setEventAlert({
      title: 'VS GRAND PRIX ENDED',
      subtitle: 'Returned to Open-World Kathmandu Valley Free Roam',
      color: 'text-slate-300',
    });
    setTimeout(() => setEventAlert(null), 2400);
  }, []);

  // Build Procedural 3D Supercar (PC High-Graphics PBR Edition)
  const createPlayerCar = useCallback((preset: CarColorPreset): THREE.Group => {
    const initialChar = getCharacterProfile(selectedCharacterIdRef.current);
    const parts = buildHighGraphicsPlayerCar(preset, initialChar);
    engineRef.current.vehicleParts = parts;
    engineRef.current.carBodyMaterial = parts.bodyMaterial;
    engineRef.current.exhaustMeshes = parts.exhaustFlames;
    engineRef.current.headlights = parts.headlights;
    engineRef.current.underglowMesh = parts.underglowMesh;
    engineRef.current.underglowLight = parts.underglowLight;

    // Apply live customized optics if active
    const cust = customizationRef.current;
    if (cust && parts.bodyMaterial) {
      parts.bodyMaterial.color.set(cust.bodyColor);
      parts.bodyMaterial.metalness = cust.metalness;
      parts.bodyMaterial.roughness = cust.roughness;
      if (parts.underglowLight) parts.underglowLight.color.set(cust.underglowColor);
      if (parts.underglowMesh) {
        (parts.underglowMesh.material as THREE.MeshBasicMaterial).color.set(cust.underglowColor);
      }
    }

    return parts.rootGroup;
  }, []);

  // Initialize Three.js Open-World Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    // Wake up Web Audio synthesizer on user touch or click
    const unlockAudio = () => {
      soundEngine.startEngine();
    };
    container.addEventListener('pointerdown', unlockAudio);

    // 360-degree Studio Turntable orbit camera controls (only when dragging the 3D canvas directly, never HUD controls)
    const onPointerDown = (e: PointerEvent) => {
      soundEngine.startEngine();
      const target = e.target as HTMLElement | null;
      if (target && target !== canvas) return;
      if (e.button === 0) {
        engineRef.current.isOrbitDragging = true;
        engineRef.current.lastPointerX = e.clientX;
        engineRef.current.lastPointerY = e.clientY;
      }
    };
    const onPointerMove = (e: PointerEvent) => {
      const s = engineRef.current;
      if (s.isOrbitDragging) {
        const dx = e.clientX - s.lastPointerX;
        const dy = e.clientY - s.lastPointerY;
        s.lastPointerX = e.clientX;
        s.lastPointerY = e.clientY;
        s.orbitAngle += dx * 0.007;
        s.orbitPitch = Math.max(-0.15, Math.min(1.05, s.orbitPitch - dy * 0.007));
      }
    };
    const onPointerUp = () => {
      engineRef.current.isOrbitDragging = false;
    };
    container.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    // 1. Scene & Himalayan Atmosphere
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x64b5f6);
    scene.fog = new THREE.FogExp2(0xa7d8f9, 0.0012);
    engineRef.current.scene = scene;

    // 2. Camera (1500m far plane ensures distant snow-capped Himalayas never clip)
    const camera = new THREE.PerspectiveCamera(65, container.clientWidth / container.clientHeight, 0.1, 1500);
    camera.position.set(0, 4.2, -9.5);
    camera.lookAt(0, 1.2, 8);
    engineRef.current.camera = camera;

    // 3. High-DPI 4K WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      stencil: false,
      depth: true,
    });
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.24;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Procedural IBL Environment for realistic metallic supercar paint, brass finials & Phewa Lake speculars
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    envTextureRef.current = envRT.texture;
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.72;
    roomEnv.dispose();

    const updateResolution = (q: GraphicQuality) => {
      const width = container.clientWidth || 800;
      const height = container.clientHeight || 500;
      const preset = GRAPHICS_PRESETS[q] || GRAPHICS_PRESETS.medium;
      const baseDpr = window.devicePixelRatio || 1;
      const dpr = Math.min(baseDpr, preset.pixelRatioCap);

      renderer.setPixelRatio(dpr);
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.far = preset.cameraFar;
      camera.updateProjectionMatrix();
    };

    updateResolution(qualityRef.current);
    engineRef.current.renderer = renderer;

    // 4. Photorealistic Himalayan Sun / Sky + Ground Bounce Hemisphere Lighting
    const ambientLight = new THREE.AmbientLight(0xdbeafe, 0.85);
    scene.add(ambientLight);
    engineRef.current.ambientLight = ambientLight;

    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x6b4c35, 0.95);
    hemiLight.position.set(0, 120, 0);
    scene.add(hemiLight);
    engineRef.current.hemiLight = hemiLight;

    const dirLight = new THREE.DirectionalLight(0xfff6e0, 2.8);
    dirLight.position.set(45, 185, 55);
    dirLight.castShadow = true;
    dirLight.shadow.mapSize.width = 2048;
    dirLight.shadow.mapSize.height = 2048;
    dirLight.shadow.camera.near = 10;
    dirLight.shadow.camera.far = 300;
    const shadowD = 65;
    dirLight.shadow.camera.left = -shadowD;
    dirLight.shadow.camera.right = shadowD;
    dirLight.shadow.camera.top = shadowD;
    dirLight.shadow.camera.bottom = -shadowD;
    dirLight.shadow.bias = -0.0004;
    dirLight.shadow.normalBias = 0.02;
    scene.add(dirLight);
    scene.add(dirLight.target);
    engineRef.current.dirLight = dirLight;

    // 5. Build Complete Open-World City & Walk-In Building Interiors
    const world = buildOpenWorldScene(scene);
    engineRef.current.colliders = world.colliders;
    engineRef.current.cubeMeshes = world.cubeMeshes;
    engineRef.current.checkpointMeshes = world.checkpointMeshes;
    engineRef.current.waterMesh = world.waterMesh;
    engineRef.current.roadMaterials = world.roadMaterials;
    engineRef.current.buildingEntrances = world.buildingEntrances;
    engineRef.current.entranceMarkers = world.entranceMarkers;
    setLandmarkBuildings(world.buildingEntrances.filter((b) => b.isLandmark));
    setCubesState(world.cubeMeshes);

    const interiorsController = buildBuildingInteriors(scene);
    engineRef.current.interiorsController = interiorsController;

    // 5b. Particle Effects & Skid Marks Manager
    const particleManager = new ParticleEffectsManager(scene);
    engineRef.current.particleEffects = particleManager;
    particleManager.setWeather(engineRef.current.weather, world.roadMaterials);

    // 5c. Visual Drift Trail Effect Component (faint, fading skid marks when slip angle exceeds threshold)
    const driftTrail = new DriftTrailEffect(scene, {
      slipThresholdDeg: 8.0,
      minSpeedKmh: 12.0,
      fadeDurationSec: 6.5,
      tireWidth: 0.28,
      yOffset: 0.045,
    });
    engineRef.current.driftTrail = driftTrail;
    driftTrail.setTune(engineRef.current.vehicleTune);

    // 5d. Autonomous AI Traffic Fleet
    const trafficSys = new TrafficSystem(scene, world.colliders);
    engineRef.current.trafficSystem = trafficSys;

    // 5e. Mobile LOD & Dynamic Day/Night Atmospheric Lighting System
    const lodManager = new MobileLODManager(renderer, camera, scene, qualityRef.current);
    engineRef.current.lodManager = lodManager;

    // 5f. Weapon & Combat System
    const combatSys = new CombatSystem(scene);
    engineRef.current.combatSystem = combatSys;

    // 5g. Hostile Syndicate Enemy AI System
    const enemyAiSys = new EnemyAiManager(scene);
    engineRef.current.enemyAi = enemyAiSys;

    // Pre-populate open-world syndicate hotspots
    enemyAiSys.spawnGangSquad(-110, 90, 4); // Industrial Docks Compound
    enemyAiSys.spawnGangSquad(45, -35, 3);  // Downtown Alleyway

    // 5h. Politician VS Politician 3D Grand Prix Rival Racing System
    const vsRacingSys = new VsRacingSystem(scene);
    engineRef.current.vsRacingSystem = vsRacingSys;

    // 6. Build Player Car
    const playerCar = createPlayerCar(selectedPreset);
    playerCar.position.set(0, 0.2, 0);
    scene.add(playerCar);
    engineRef.current.playerCar = playerCar;

    // 6b. Humanoid Character Avatar (Selected Nepali Political Figure or Driver)
    const avatar = new CharacterAvatar(getCharacterProfile(selectedCharacterIdRef.current));
    scene.add(avatar.mesh);
    avatar.mesh.visible = false;
    engineRef.current.characterAvatar = avatar;

    // 6c. GTA 3D Mission Waypoint Beacon & Pay 'n' Spray Garage Hologram
    const missionBeacon = new MissionBeaconVisual();
    scene.add(missionBeacon.mesh);
    engineRef.current.missionBeacon = missionBeacon;

    const repairBeacon = new MissionBeaconVisual();
    repairBeacon.setLocation(REPAIR_SHOP_LOCATION.x, REPAIR_SHOP_LOCATION.z, 0xffaa00);
    scene.add(repairBeacon.mesh);
    engineRef.current.repairBeacon = repairBeacon;

    // Apply active Low-End / High-End graphics preset across renderer, shadows, traffic, and particles
    applyGraphicsQualityToEngine(qualityRef.current);

    // Resize Observer
    const resizeObserver = new ResizeObserver(() => updateResolution(qualityRef.current));
    resizeObserver.observe(container);

    // 7. Open-World Kinematics & Physics Loop
    let animationId: number;

    const gameLoop = (time: number) => {
      animationId = requestAnimationFrame(gameLoop);

      const state = engineRef.current;
      const rawDelta = state.lastTime ? (time - state.lastTime) / 1000 : 0.016;
      state.lastTime = time;
      const delta = Math.min(0.06, Math.max(0.001, rawDelta));

      // Measure FPS
      state.frameCount++;
      if (time - state.fpsTimer > 500) {
        state.fpsTimer = time;
        state.frameCount = 0;
      }

      const input = activeInput.current;

      // ==========================================
      // GTA ON-FOOT CHARACTER FREEROAM LOGIC
      // ==========================================
      if (state.playerMode === 'onfoot') {
        const isSprinting = input.nitro;
        const moveSpeed = isSprinting ? 9.5 : 4.8;
        const isWalkingFwd = input.forward;
        const isWalkingBwd = input.backward;
        const isSteeringLeft = input.left;
        const isSteeringRight = input.right;

        // Turn character heading
        if (isSteeringLeft) state.charHeading += delta * 3.4;
        if (isSteeringRight) state.charHeading -= delta * 3.4;

        let charMoveVel = 0;
        if (isWalkingFwd) charMoveVel = moveSpeed;
        else if (isWalkingBwd) charMoveVel = -moveSpeed * 0.6;

        state.charSpeed = THREE.MathUtils.lerp(state.charSpeed, charMoveVel, delta * 8);

        // Jump physics & ground detection
        if (input.handbrake && !state.isCharAirborne) {
          state.isCharAirborne = true;
          state.charVerticalVel = 7.5;
          soundEngine.playStuntJumpSound();
        }

        if (state.isCharAirborne) {
          state.charY += state.charVerticalVel * delta;
          state.charVerticalVel -= 22 * delta; // Gravity
          if (state.charY <= 0.2) {
            state.charY = 0.2;
            state.isCharAirborne = false;
            state.charVerticalVel = 0;
            soundEngine.playFootstep();
          }
        }

        // Translation
        let nextCharX = state.charX + Math.sin(state.charHeading) * state.charSpeed * delta;
        let nextCharZ = state.charZ + Math.cos(state.charHeading) * state.charSpeed * delta;

        // Collision detection for character against indoor room bounds OR exterior city obstacles
        const charRadius = 0.45;
        if (state.activeInteriorDef) {
          const bnd = state.activeInteriorDef.bounds;
          nextCharX = THREE.MathUtils.clamp(nextCharX, bnd.minX, bnd.maxX);
          nextCharZ = THREE.MathUtils.clamp(nextCharZ, bnd.minZ, bnd.maxZ);

          // Animate active indoor props & Nepali political figure NPCs
          state.interiorsController?.update(delta, time * 0.001);

          // Find nearest interactive NPC leader or activity hotspot inside the room
          let closestSpot: InteriorHotspot | null = null;
          let closestSpotDist = Infinity;
          for (const h of state.activeInteriorDef.hotspots) {
            const d = Math.hypot(nextCharX - h.x, nextCharZ - h.z);
            if (d <= h.radius && d < closestSpotDist) {
              closestSpotDist = d;
              closestSpot = h;
            }
          }
          state.nearInteriorHotspot = closestSpot;

          // Walk onto glowing green Exit Mat after brief entry grace period to step back outside
          if (state.interiorEntryCooldown > 0) {
            state.interiorEntryCooldown = Math.max(0, state.interiorEntryCooldown - delta);
          } else {
            const distExit = Math.hypot(
              nextCharX - state.activeInteriorDef.exitMatPos.x,
              nextCharZ - state.activeInteriorDef.exitMatPos.z
            );
            if (distExit < 1.35) {
              handleExitBuilding();
              return;
            }
          }
        } else {
          state.nearInteriorHotspot = null;
          if (Math.abs(nextCharX) > HALF_MAP - 4) nextCharX = Math.sign(nextCharX) * (HALF_MAP - 4);
          if (Math.abs(nextCharZ) > HALF_MAP - 4) nextCharZ = Math.sign(nextCharZ) * (HALF_MAP - 4);

          for (const c of state.colliders) {
            if (state.charY < c.box.max.y) {
              const minX = c.box.min.x - charRadius;
              const maxX = c.box.max.x + charRadius;
              const minZ = c.box.min.z - charRadius;
              const maxZ = c.box.max.z + charRadius;
              if (nextCharX > minX && nextCharX < maxX && nextCharZ > minZ && nextCharZ < maxZ) {
                nextCharX = state.charX;
                nextCharZ = state.charZ;
                state.charSpeed = 0;
                break;
              }
            }
          }
        }

        state.charX = nextCharX;
        state.charZ = nextCharZ;

        // Footstep audio cadence
        const isMovingOnFoot = Math.abs(state.charSpeed) > 0.5 && !state.isCharAirborne;
        if (isMovingOnFoot) {
          state.footstepTimer += delta * (isSprinting ? 4.5 : 2.8);
          if (state.footstepTimer >= 1.0) {
            state.footstepTimer = 0;
            soundEngine.playFootstep();
          }
        } else {
          state.footstepTimer = 0;
        }

        // Update 3D Character Avatar skeleton & animations
        if (state.characterAvatar) {
          state.characterAvatar.update(
            delta,
            state.charX,
            state.charY,
            state.charZ,
            state.charHeading,
            isMovingOnFoot,
            isSprinting,
            state.isCharAirborne
          );
        }

        // Distance to player's parked vehicle or nearest AI traffic car (only when outdoors)
        if (state.activeBuilding) {
          if (nearVehiclePrompt !== null) setNearVehiclePrompt(null);
        } else {
          const distToCar = Math.hypot(state.charX - state.posX, state.charZ - state.posZ);
          const nearTraffic = trafficSys?.getNearestVehicle({ x: state.charX, z: state.charZ }, 5.5);
          const nearPrompt =
            distToCar < 5.5
              ? 'Apex Hypercar'
              : nearTraffic
              ? `Traffic ${nearTraffic.type.toUpperCase()}`
              : null;
          if (nearPrompt !== nearVehiclePrompt) {
            setNearVehiclePrompt(nearPrompt);
          }
        }
      }

      // ==========================================
      // ACCELERATION & REVERSE SPEED DYNAMICS (DRIVING)
      // ==========================================
      const currentTune = VEHICLE_TUNES[state.vehicleTune || 'hyper'];
      const isBoosting = state.playerMode === 'driving' && input.nitro && state.nitro > 5;
      const isHandbraking = state.playerMode === 'driving' && input.handbrake;

      // BEAST MODE: 1,850 HP Quad-Turbo Overdrive Dynamics
      if (state.isBeastMode) {
        state.beastTimer -= delta;
        state.beastEnergy = Math.max(0, (state.beastTimer / 16.0) * 100);
        if (state.beastTimer <= 0) {
          state.isBeastMode = false;
          setIsBeastMode(false);
          state.vehicleParts?.setBeastMode(false);
          setEventAlert({
            title: 'BEAST OVERDRIVE CYCLED DOWN',
            subtitle: 'Recharging hyper-capacitors for next surge',
            color: 'text-amber-400',
          });
          setTimeout(() => setEventAlert(null), 2500);
        }
      } else {
        if (Math.abs(state.speed) > 25 || isHandbraking || isBoosting) {
          state.beastEnergy = Math.min(100, state.beastEnergy + delta * 3.2);
        }
      }

      // Weather traction adjustments: rain makes the asphalt slicker!
      const isRaining = state.weather === 'rain';
      const rainGripMod = isRaining ? 1.3 : 1.0;

      const beastSpeedMult = state.isBeastMode ? 1.35 : 1.0;
      const beastAccelMult = state.isBeastMode ? 1.75 : 1.0;

      // Active Aerodynamic Slipstream & 3D Turbo Boost Pad Multipliers
      if (state.boostPadTimer > 0) {
        state.boostPadTimer = Math.max(0, state.boostPadTimer - delta);
      }
      const slipstreamMult = state.isDrafting ? 1.14 : 1.0;
      const turboPadMult = state.boostPadTimer > 0 ? 1.24 : 1.0;

      const maxForwardSpeed =
        (isBoosting ? (state.isBeastMode ? 128 : 96) : state.isBeastMode ? 112 : 72) *
        (currentTune.topSpeedKmh / 335) *
        (state.customTopSpeedMult || 1.0) *
        beastSpeedMult *
        slipstreamMult *
        turboPadMult;
      const maxReverseSpeed = -18; // ~-65 km/h

      if (state.isDrafting && state.speed > 18) {
        // Rapidly recharge Nitro while drafting in rival's aerodynamic slipstream
        state.nitro = Math.min(100, state.nitro + delta * 18);
      }

      if (isBoosting || state.boostPadTimer > 0) {
        if (isBoosting) {
          state.nitro = Math.max(0, state.nitro - delta * 22);
        }
        state.speed = THREE.MathUtils.lerp(
          state.speed,
          maxForwardSpeed,
          delta * 3.8 * currentTune.accelMult * (state.customAccelMult || 1.0) * beastAccelMult
        );
      } else if (input.forward) {
        state.nitro = Math.min(100, state.nitro + delta * 8);
        state.speed = THREE.MathUtils.lerp(
          state.speed,
          maxForwardSpeed,
          delta * 2.2 * currentTune.accelMult * (state.customAccelMult || 1.0) * beastAccelMult * slipstreamMult
        );
      } else if (input.backward) {
        // If moving forward, brake hard. If stopped or moving backwards, reverse!
        if (state.speed > 1) {
          state.speed = THREE.MathUtils.lerp(state.speed, 0, delta * 4.5 * (state.customBrakingMult || 1.0));
        } else {
          state.speed = THREE.MathUtils.lerp(state.speed, maxReverseSpeed, delta * 2.0);
        }
      } else {
        // If Cruise Control (Auto-Gas) is enabled, maintain brisk racing/cruising velocity
        if (state.isCruising && !isHandbraking) {
          const cruiseBase = state.vsRacingSystem?.isActive() ? 56 : 24;
          const cruiseTarget =
            cruiseBase *
            (currentTune.topSpeedKmh / 335) *
            (state.customTopSpeedMult || 1.0) *
            slipstreamMult;
          state.speed = THREE.MathUtils.lerp(state.speed, cruiseTarget, delta * 2.4);
          state.nitro = Math.min(100, state.nitro + delta * 5);
        } else {
          // Natural coasting deceleration
          state.speed = THREE.MathUtils.lerp(state.speed, 0, delta * 0.8);
        }
      }

      // Hold player supercar at the starting grid during 3-2-1-GO! VS Race countdown
      if (state.vsRacingSystem?.isActive() && (state.vsRaceState?.countdown ?? 0) > 0) {
        state.speed = 0;
        state.posX = -2.4;
        state.posZ = 12;
        state.heading = 0;
        state.steerAngle = 0;
      }

      // Turbo flutter and aggressive anti-lag exhaust backfire on throttle lift-off!
      if (state.wasAccelerating && !input.forward && Math.abs(state.speed) > 22) {
        soundEngine.playTurboFlutter();
        soundEngine.playBackfire();
        state.backfireTimer = 0.22;
        if (particleManager) {
          const cosH = Math.cos(state.heading);
          const sinH = Math.sin(state.heading);
          const exL = new THREE.Vector3(
            state.posX - cosH * 0.4 - sinH * 2.2,
            state.posY + 0.32,
            state.posZ + sinH * 0.4 - cosH * 2.2
          );
          const exR = new THREE.Vector3(
            state.posX + cosH * 0.4 - sinH * 2.2,
            state.posY + 0.32,
            state.posZ - sinH * 0.4 - cosH * 2.2
          );
          particleManager.emitExhaustBackfire([exL, exR], state.heading);
        }
      }
      state.wasAccelerating = input.forward;

      // Gear change shift click & downshift backfire pop
      const speedKmh = Math.round(Math.abs(state.speed) * 3.6);
      const calculatedGear = state.speed < 0 ? 0 : Math.min(6, Math.max(1, Math.floor(speedKmh / 52) + 1));
      if (calculatedGear !== state.lastGear && speedKmh > 15) {
        soundEngine.playShiftSound();
        if (calculatedGear < state.lastGear) {
          soundEngine.playBackfire();
          state.backfireTimer = 0.16;
        }
        state.lastGear = calculatedGear;
      }

      // Continuous RPM dynamics
      const gearMinSpd = calculatedGear <= 1 ? 0 : (calculatedGear - 1) * 50;
      const gearMaxSpd = Math.max(1, calculatedGear) * 58;
      const gearFrac = Math.min(
        1,
        Math.max(0, (speedKmh - gearMinSpd) / Math.max(25, gearMaxSpd - gearMinSpd))
      );
      const isStoppedRevving = speedKmh <= 0 && input.forward;
      const liveRpm = Math.min(
        8800,
        isStoppedRevving
          ? 5800
          : speedKmh <= 0
          ? 1000
          : Math.round(2200 + gearFrac * 6200 + (isBoosting ? 600 : 0))
      );

      // Handbrake drift traction loss & tuning modifiers
      const targetDriftFactor = (isHandbraking ? 2.4 : 1.0) * currentTune.driftMult * rainGripMod;
      if (isHandbraking) {
        state.driftFactor = THREE.MathUtils.lerp(state.driftFactor, targetDriftFactor, delta * 6);
        state.speed = THREE.MathUtils.lerp(state.speed, 0, delta * 1.3);
        if (Math.abs(state.speed) > 10) soundEngine.playTireScreech();
      } else {
        state.driftFactor = THREE.MathUtils.lerp(state.driftFactor, targetDriftFactor, delta * 4);
      }

      // ==========================================
      // 360-DEGREE STEERING & DRIFT MECHANICS
      // ==========================================
      const speedRatio = Math.abs(state.speed) / 80;
      // High agility at moderate speed, smooth stabilization at ultra-high speed
      const baseTurnRate = 2.4 * state.driftFactor * (state.customHandlingMult || 1.0);
      const turnMultiplier = state.speed >= 0 ? 1 : -1; // Invert steering when reversing

      let targetSteer = input.analogSteer || 0;
      if (input.left) targetSteer = 1;
      if (input.right) targetSteer = -1;

      state.steerAngle = THREE.MathUtils.lerp(state.steerAngle, targetSteer, delta * 9);

      if (Math.abs(state.speed) > 0.5) {
        state.heading += state.steerAngle * baseTurnRate * delta * turnMultiplier;
      }

      // Drift Scoring & Particle Smoke Generation
      const isDriftingNow =
        (isHandbraking || (isRaining && Math.abs(state.steerAngle) > 0.6)) &&
        Math.abs(state.speed) > 14 &&
        Math.abs(state.steerAngle) > 0.25;

      // Rear wheel coordinates for visual drift trail ribbons and tire smoke
      const cosH = Math.cos(state.heading);
      const sinH = Math.sin(state.heading);
      const leftRearWheel = new THREE.Vector3(
        state.posX - cosH * 0.95 - sinH * 1.3,
        state.posY + 0.05,
        state.posZ + sinH * 0.95 - cosH * 1.3
      );
      const rightRearWheel = new THREE.Vector3(
        state.posX + cosH * 0.95 - sinH * 1.3,
        state.posY + 0.05,
        state.posZ - sinH * 0.95 - cosH * 1.3
      );

      // Compute continuous Drift Slip Angle in degrees
      const rawSlip =
        -state.steerAngle *
        (isDriftingNow ? 38 : 14) *
        Math.min(1.35, speedKmh / 140) *
        (state.driftFactor || 1);
      const liveDriftAngleDeg = parseFloat(
        Math.max(-58, Math.min(58, rawSlip)).toFixed(1)
      );

      // Update Visual Drift Trail Effect Component (faint, fading skid marks when slip angle exceeds threshold)
      if (driftTrail) {
        driftTrail.update({
          leftRearWheel,
          rightRearWheel,
          driftSlipAngleDeg: liveDriftAngleDeg,
          speedKmh,
          isAirborne: state.isAirborne,
          delta,
          heading: state.heading,
          isBraking: input.backward && speedKmh > 25,
        });
      }

      if (isDriftingNow) {
        const driftPointsRate = Math.round(
          Math.abs(state.speed) * 12 * delta * (currentTune.id === 'drift' ? 2.5 : 1.0)
        );
        state.driftScoreAccum += driftPointsRate;
        state.currentDriftCombo += driftPointsRate;
        state.driftGraceTimer = 0.45;
        state.score += Math.round(driftPointsRate * 0.4);

        if (particleManager) {
          particleManager.emitTireSmoke(leftRearWheel, rightRearWheel, currentTune.id === 'drift' ? 1.8 : 1.0);
        }
      } else if (state.currentDriftCombo > 0) {
        state.driftGraceTimer -= delta;
        if (state.driftGraceTimer <= 0) {
          const completedCombo = Math.round(state.currentDriftCombo);
          state.currentDriftCombo = 0;
          if (completedCombo >= 200) {
            const res = recordLeaderboardMilestone(
              'drift_combo',
              completedCombo,
              state.posX,
              state.posZ
            );
            if (res.isNewPersonalBest && res.alertTitle && res.alertSubtitle) {
              setEventAlert({
                title: res.alertTitle,
                subtitle: res.alertSubtitle,
                color: 'text-amber-300',
              });
              setTimeout(() => setEventAlert(null), 3200);
            }
          }
        }
      }

      // Nitro Exhaust Sparks
      if (isBoosting && particleManager) {
        const cosH = Math.cos(state.heading);
        const sinH = Math.sin(state.heading);
        const exhaustL = new THREE.Vector3(
          state.posX - cosH * 0.4 - sinH * 2.2,
          state.posY + 0.32,
          state.posZ + sinH * 0.4 - cosH * 2.2
        );
        const exhaustR = new THREE.Vector3(
          state.posX + cosH * 0.4 - sinH * 2.2,
          state.posY + 0.32,
          state.posZ - sinH * 0.4 - cosH * 2.2
        );
        particleManager.emitNitroSparks([exhaustL, exhaustR], state.heading);
      }

      // ==========================================
      // WORLD POSITION TRANSLATION
      // ==========================================
      const forwardX = Math.sin(state.heading);
      const forwardZ = Math.cos(state.heading);

      let nextPosX = state.posX + forwardX * state.speed * delta;
      let nextPosZ = state.posZ + forwardZ * state.speed * delta;

      // ==========================================
      // STUNT RAMP AIRBORNE PHYSICS & LAUNCH
      // ==========================================
      STUNT_RAMPS.forEach((ramp) => {
        const dist = Math.hypot(state.posX - ramp.x, state.posZ - ramp.z);
        if (dist < 10 && !state.isAirborne && state.speed > 24) {
          state.isAirborne = true;
          const launchBoost = currentTune.id === 'offroad' ? 1.35 : 1.0;
          state.verticalVelocity = (14 + (state.speed / 70) * 8) * launchBoost;
          soundEngine.playStuntJumpSound();
        }
      });

      if (state.isAirborne) {
        state.airtimeClock += delta;
        state.posY += state.verticalVelocity * delta;
        state.verticalVelocity -= 22 * delta; // Gravity

        // Landing check
        if (state.posY <= 0.2) {
          state.posY = 0.2;
          state.isAirborne = false;
          state.camShake = 0.45; // Landing impact shake
          const jumpAirtime = parseFloat(state.airtimeClock.toFixed(2));
          const stuntScoreBonus = Math.round(jumpAirtime * 850);
          state.score += stuntScoreBonus;

          const airRes =
            jumpAirtime >= 0.4
              ? recordLeaderboardMilestone('airtime', jumpAirtime, state.posX, state.posZ)
              : null;

          setEventAlert({
            title: airRes?.isNewPersonalBest ? 'NEW AIRTIME STUNT RECORD!' : 'MEGA STUNT LANDED!',
            subtitle: `Airtime: ${jumpAirtime}s • +${stuntScoreBonus.toLocaleString()} PTS${
              airRes?.newRank ? ` • Rank #${airRes.newRank}` : ''
            }`,
            color: 'text-amber-400',
          });
          setTimeout(() => setEventAlert(null), 3000);
          state.airtimeClock = 0;
        }
      }

      // ==========================================
      // COLLISION DETECTION & ANTI-STUCK DEPENETRATION
      // ==========================================
      const carRadius = 1.6;
      let hasCollided = false;

      // Map boundary clamp (-242 to 242)
      if (Math.abs(nextPosX) > HALF_MAP - 8) {
        nextPosX = Math.sign(nextPosX) * (HALF_MAP - 8);
        state.speed = -state.speed * 0.4;
        hasCollided = true;
      }
      if (Math.abs(nextPosZ) > HALF_MAP - 8) {
        nextPosZ = Math.sign(nextPosZ) * (HALF_MAP - 8);
        state.speed = -state.speed * 0.4;
        hasCollided = true;
      }

      // Building & container box collision with shallowest-axis depenetration
      for (const c of state.colliders) {
        if (state.posY < c.box.max.y) {
          const cMinX = c.box.min.x - carRadius;
          const cMaxX = c.box.max.x + carRadius;
          const cMinZ = c.box.min.z - carRadius;
          const cMaxZ = c.box.max.z + carRadius;

          // Check if candidate position is inside the expanded obstacle box
          if (nextPosX > cMinX && nextPosX < cMaxX && nextPosZ > cMinZ && nextPosZ < cMaxZ) {
            hasCollided = true;

            const cCenterX = (c.box.min.x + c.box.max.x) / 2;
            const cCenterZ = (c.box.min.z + c.box.max.z) / 2;
            const halfW = (c.box.max.x - c.box.min.x) / 2 + carRadius;
            const halfD = (c.box.max.z - c.box.min.z) / 2 + carRadius;

            const dx = nextPosX - cCenterX;
            const dz = nextPosZ - cCenterZ;
            const overlapX = halfW - Math.abs(dx);
            const overlapZ = halfD - Math.abs(dz);

            // Depenetrate along the shallowest overlap axis so the car slides smoothly
            if (overlapX < overlapZ) {
              nextPosX = cCenterX + Math.sign(dx || 1) * (halfW + 0.08);
            } else {
              nextPosZ = cCenterZ + Math.sign(dz || 1) * (halfD + 0.08);
            }
          }
        }
      }

      if (hasCollided) {
        soundEngine.playCrashSound();
        soundEngine.playMetalScratch();
        state.camShake = 0.25;
        if (particleManager) {
          particleManager.emitCrashSparks(new THREE.Vector3(nextPosX, state.posY, nextPosZ));
        }
        // GTA Scratch Damage accumulation
        const scratchInc = Math.round(2 + (Math.abs(state.speed) / 25) * 6);
        state.carScratchDamage = Math.min(100, (state.carScratchDamage || 0) + scratchInc);
        setCarScratchDamage(state.carScratchDamage);
        if (state.vehicleParts) {
          state.vehicleParts.setScratchDamage(state.carScratchDamage);
        }
        // High speed barrier smash adds wanted heat
        if (Math.abs(state.speed) > 35 && state.wantedLevel < 5) {
          state.wantedLevel = Math.min(5, state.wantedLevel + 1);
          setWantedLevel(state.wantedLevel);
          soundEngine.setPoliceSiren(true);
        }
        // Maintain continuous sliding velocity so the car never gets stuck or stalled
        state.speed = Math.sign(state.speed) * Math.max(10, Math.abs(state.speed) * 0.85);
        const dmg = currentTune.id === 'offroad' ? 1 : 2;
        state.health = Math.max(25, state.health - dmg);
      }

      // Always commit position (safely outside any obstacle)
      state.posX = nextPosX;
      state.posZ = nextPosZ;

      // ==========================================
      // AUTONOMOUS TRAFFIC UPDATE & NEAR MISSES
      // ==========================================
      const activePlayerX = state.playerMode === 'onfoot' ? state.charX : state.posX;
      const activePlayerY = state.playerMode === 'onfoot' ? state.charY : state.posY;
      const activePlayerZ = state.playerMode === 'onfoot' ? state.charZ : state.posZ;
      const activePlayerSpeed = state.playerMode === 'onfoot' ? state.charSpeed : state.speed;
      const activePlayerHeading = state.playerMode === 'onfoot' ? state.charHeading : state.heading;

      if (trafficSys) {
        trafficSys.update(
          delta,
          {
            x: activePlayerX,
            y: activePlayerY,
            z: activePlayerZ,
            speed: activePlayerSpeed,
            heading: activePlayerHeading,
          },
          (_dist) => {
            state.nearMissCount = (state.nearMissCount || 0) + 1;
            const nearMissBonus = 350 * state.multiplier;
            state.score += nearMissBonus;
            setNearMissCount(state.nearMissCount);
            setEventAlert({
              title: 'SLICK NEAR MISS! +350 PTS',
              subtitle: `Traffic shave at ${speedKmh} km/h • Near-Miss Combo x${state.nearMissCount}`,
              color: 'text-cyan-400',
            });
            setTimeout(() => setEventAlert(null), 2500);
          },
          (hitPos) => {
            if (state.isBeastMode || speedKmh > 165) {
              // BEAST MOMENTUM DEMOLISHES TRAFFIC / ROADBLOCKS!
              if (particleManager) {
                particleManager.emitBeastShockwave(hitPos, state.heading);
                particleManager.emitCrashSparks(hitPos);
              }
              soundEngine.playPoliceWreckSound();
              state.camShake = 0.65;
              state.cash += 1500;
              state.score += 5000;
              setCash(state.cash);
              soundEngine.playCashRegisterChime();

              setEventAlert({
                title: '💥 ROADBLOCK DEMOLISHED! +$1,500 💥',
                subtitle: 'Apex Beast momentum pulverized interceptor traffic • +5,000 PTS',
                color: 'text-amber-400 font-black',
              });
              setTimeout(() => setEventAlert(null), 3000);
            } else {
              if (particleManager) particleManager.emitCrashSparks(hitPos);
              soundEngine.playCrashSound();
              soundEngine.playMetalScratch();
              state.camShake = 0.5;
              // Traffic collision causes scratch damage & police heat
              const trafficScratch = Math.round(6 + (Math.abs(state.speed) / 20) * 8);
              state.carScratchDamage = Math.min(100, (state.carScratchDamage || 0) + trafficScratch);
              setCarScratchDamage(state.carScratchDamage);
              if (state.vehicleParts) {
                state.vehicleParts.setScratchDamage(state.carScratchDamage);
              }
              state.wantedLevel = Math.min(5, (state.wantedLevel || 0) + 1);
              setWantedLevel(state.wantedLevel);
              soundEngine.setPoliceSiren(true);
              const damage = currentTune.id === 'offroad' ? 4 : 10;
              state.health = Math.max(10, state.health - damage);
              state.speed = -state.speed * 0.35;
            }
          },
          state.wantedLevel
        );
      }

      // Update Particle Simulation
      if (particleManager) {
        particleManager.update(delta, new THREE.Vector3(state.posX, state.posY, state.posZ));
      }

      // Update Dynamic Audio Engine with real-time RPM telemetry (silenced while visiting indoors)
      if (!state.activeBuilding) {
        soundEngine.updateEngineRPM({
          rpm: liveRpm,
          gear: calculatedGear,
          speedKmh,
          isAccelerating: input.forward,
          isBraking: input.backward,
          isBoosting,
          isDrifting: isDriftingNow,
          tune: state.isBeastMode ? 'beast' : ((state.vehicleTune as VehicleTune) || 'hyper'),
          isBeastMode: state.isBeastMode,
        });
      }

      // Total Distance
      state.distance += (Math.abs(state.speed) * delta) / 1000;
      state.score += Math.round(Math.abs(state.speed) * delta * 0.5);

      // ==========================================
      // SPEED TRAP DETECTION
      // ==========================================
      SPEED_TRAPS.forEach((trap) => {
        const trapDist = Math.hypot(state.posX - trap.x, state.posZ - trap.z);
        const currentKmh = Math.round(Math.abs(state.speed) * 3.6);
        if (trapDist < 9 && currentKmh >= 180 && (!trap.recordKmh || currentKmh > trap.recordKmh)) {
          trap.recordKmh = currentKmh;
          soundEngine.playSpeedTrapSound();
          setScreenFlash('speed-trap');
          setTimeout(() => setScreenFlash(null), 250);

          state.score += 1500;
          const speedRes = recordLeaderboardMilestone(
            'speed_trap',
            currentKmh,
            state.posX,
            state.posZ
          );
          setEventAlert({
            title: speedRes.isNewPersonalBest
              ? `NEW SPEED TRAP RECORD: ${currentKmh} KM/H!`
              : `SPEED TRAP: ${currentKmh} KM/H!`,
            subtitle: `${trap.name} • +1,500 PTS${
              speedRes.newRank ? ` • Standings #${speedRes.newRank}` : ''
            }`,
            color: 'text-rose-400',
          });
          setTimeout(() => setEventAlert(null), 3000);
        }
      });

      // ==========================================
      // HOLO-CUBE COLLECTIBLES
      // ==========================================
      state.cubeMeshes.forEach((c) => {
        if (!c.collected) {
          c.mesh.rotation.y += delta * 2.5;
          const dist = Math.hypot(state.posX - c.x, state.posZ - c.z);
          if (dist < 3.2) {
            c.collected = true;
            c.mesh.visible = false;
            soundEngine.playCollectSound();
            state.score += 2000;
            state.cubesCollected++;
            setCubesState([...state.cubeMeshes]);

            setEventAlert({
              title: `HOLO DATA CUBE [${state.cubesCollected}/15]`,
              subtitle: 'Open-World Artifact Synchronized! +2,000 PTS',
              color: 'text-purple-400',
            });
            setTimeout(() => setEventAlert(null), 2800);
          }
        }
      });

      // ==========================================
      // POLITICIAN VS POLITICIAN GRAND PRIX OR SOLO CIRCUIT RACING
      // ==========================================
      const triggerTurboPadBoost = (padName: string) => {
        state.boostPadTimer = 1.65;
        state.speed = Math.max(state.speed + 22, 68);
        state.nitro = Math.min(100, state.nitro + 30);
        state.camShake = Math.max(state.camShake, 0.28);
        state.score += 350;
        soundEngine.playBackfire();
        soundEngine.playCheckpointSound();
        setEventAlert({
          title: `⚡ TURBO BOOST PAD · ${padName.toUpperCase()}`,
          subtitle: '+30% Nitro Refill · +350 PTS · Maximum Velocity Surge!',
          color: 'text-sky-300',
        });
        setTimeout(() => setEventAlert(null), 1800);
      };

      if (state.vsRacingSystem?.isActive()) {
        const updatedVs = state.vsRacingSystem.update(
          delta,
          {
            x: state.posX,
            z: state.posZ,
            speed: state.speed,
            heading: state.heading,
          },
          {
            onCheckpointPass: (cpIdx, lap, totalLaps) => {
              soundEngine.playCheckpointSound();
              state.score += 1200;
              state.raceCheckpointIdx = cpIdx;
              if (cpIdx === 0 && lap > 1) {
                setEventAlert({
                  title: `LAP ${lap} OF ${totalLaps}!`,
                  subtitle: '+1,200 PTS · Keep pushing to hold the lead!',
                  color: 'text-amber-300',
                });
                setTimeout(() => setEventAlert(null), 2400);
              }
            },
            onCountdownTick: (countdownNum) => {
              if (countdownNum > 0) {
                soundEngine.playMenuTick(1.0);
              } else {
                soundEngine.playCheckpointSound();
                state.isCruising = true;
                setIsCruising(true);
                state.speed = Math.max(state.speed, 30);
                state.raceStartTime = performance.now();
                setEventAlert({
                  title: 'GO! GO! GO! GRAND PRIX LAUNCH!',
                  subtitle: 'Follow the glowing golden chevrons & hit Turbo Pads to win!',
                  color: 'text-emerald-400',
                });
                setTimeout(() => setEventAlert(null), 2500);
              }
            },
            onPositionChange: (newPos, prevPos, rivalName) => {
              if (newPos < prevPos) {
                state.score += 500;
                soundEngine.playCollectSound();
                setEventAlert({
                  title: `OVERTAKE! P${newPos} — PASSED ${rivalName.toUpperCase()}!`,
                  subtitle: '+500 Overtake Bonus · Hold the racing line!',
                  color: 'text-emerald-300',
                });
                setTimeout(() => setEventAlert(null), 2100);
              } else {
                setEventAlert({
                  title: `${rivalName.toUpperCase()} TOOK P${prevPos}!`,
                  subtitle: 'Draft behind them for Slipstream Turbo + Nitro!',
                  color: 'text-amber-300',
                });
                setTimeout(() => setEventAlert(null), 2100);
              }
            },
            onTurboPadHit: triggerTurboPadBoost,
            onRaceFinish: (finalVsState) => {
              state.raceActive = false;
              state.isDrafting = false;
              const isWin = finalVsState.playerPosition === 1;
              const prizeCash = isWin ? 15000 : 5000;
              const prizeScore = isWin ? 15000 : 5000;
              state.cash += prizeCash;
              state.score += prizeScore;
              setCash(state.cash);
              soundEngine.playCashRegisterChime();
              soundEngine.playMissionJingle('complete');

              if (finalVsState.elapsedSec > 5) {
                recordLeaderboardMilestone(
                  'lap_time',
                  parseFloat((finalVsState.elapsedSec / Math.max(1, finalVsState.totalLaps)).toFixed(2)),
                  state.posX,
                  state.posZ
                );
              }

              setEventAlert({
                title: isWin
                  ? `1ST PLACE VICTORY! ${finalVsState.winnerName?.toUpperCase()} WINS!`
                  : `GRAND PRIX FINISHED (#${finalVsState.playerPosition}) · WINNER: ${finalVsState.winnerName?.toUpperCase()}`,
                subtitle: `+Rs. ${prizeCash.toLocaleString()} NPR Prize · +${prizeScore.toLocaleString()} Championship PTS`,
                color: isWin ? 'text-amber-300' : 'text-sky-300',
              });
              setTimeout(() => setEventAlert(null), 4500);
              setShowVsRaceModal(true);
            },
          }
        );

        const vsEffects = state.vsRacingSystem.getLastFrameEffects();
        state.isDrafting = vsEffects.isDrafting;
        state.vsRaceState = updatedVs;
        if (updatedVs) {
          state.raceCheckpointIdx = state.vsRacingSystem.getActivePlayerCheckpointIdx();
        }
      } else {
        state.isDrafting = false;
        if (state.vsRacingSystem && state.playerMode === 'driving') {
          state.vsRacingSystem.updateFreeRoamPads(
            delta,
            { x: state.posX, z: state.posZ, speed: state.speed },
            triggerTurboPadBoost
          );
        }
        if (state.raceActive) {
        const targetCp = CIRCUIT_CHECKPOINTS[state.raceCheckpointIdx];
        const distToCp = Math.hypot(state.posX - targetCp.x, state.posZ - targetCp.z);

        if (distToCp < targetCp.radius) {
          soundEngine.playCheckpointSound();
          state.score += 1000;
          state.raceCheckpointIdx++;

          if (state.raceCheckpointIdx >= CIRCUIT_CHECKPOINTS.length) {
            // Lap complete!
            state.raceActive = false;
            state.score += 10000;
            const lapTimeNumeric = parseFloat(((time - state.raceStartTime) / 1000).toFixed(2));
            const lapRes = recordLeaderboardMilestone(
              'lap_time',
              lapTimeNumeric,
              state.posX,
              state.posZ
            );
            setEventAlert({
              title: lapRes.isNewPersonalBest
                ? 'NEW CIRCUIT LAP RECORD!'
                : 'CIRCUIT LAP COMPLETE!',
              subtitle: `Time: ${lapTimeNumeric.toFixed(2)}s • Champion Bonus: +10,000 PTS${
                lapRes.newRank ? ` • Standings #${lapRes.newRank}` : ''
              }`,
              color: 'text-emerald-400',
            });
            setTimeout(() => setEventAlert(null), 4000);
          }
        }
        }
      }

      // Highlight active target checkpoint arch in 3D scene during races
      if (state.checkpointMeshes.length > 0) {
        const activeCpIdx = state.raceCheckpointIdx % state.checkpointMeshes.length;
        const pulseScale = 1 + 0.08 * Math.sin(time * 0.008);
        for (let i = 0; i < state.checkpointMeshes.length; i++) {
          const cpGroup = state.checkpointMeshes[i];
          if (state.raceActive || state.vsRacingSystem?.isActive()) {
            const isTarget = i === activeCpIdx;
            cpGroup.scale.setScalar(isTarget ? pulseScale : 0.92);
          } else {
            cpGroup.scale.setScalar(1);
          }
        }
      }

      // ==========================================
      // UPDATE 3D PLAYER CAR MESH & HIGH-GRAPHICS DYNAMICS
      // ==========================================
      if (state.playerCar) {
        state.playerCar.position.set(state.posX, state.posY, state.posZ);
        state.playerCar.rotation.y = state.heading;

        // Keep soft shadow directional light centered around the car
        if (state.dirLight) {
          state.dirLight.position.set(state.posX + 60, 120, state.posZ + 60);
          state.dirLight.target.position.set(state.posX, 0, state.posZ);
          state.dirLight.target.updateMatrixWorld();
        }

        if (state.vehicleParts) {
          const vp = state.vehicleParts;
          const isBraking = input.backward || input.handbrake;

          // 0. Active Hydraulic Aerodynamic Rear Spoiler & Airbrake
          vp.updateAeroSpoiler(speedKmh, isBraking, state.isBeastMode, delta);

          // 1. Dynamic incandescent brake rotor heating
          if (isBraking && Math.abs(state.speed) > 4) {
            state.brakeHeat = Math.min(1, state.brakeHeat + delta * 2.8);
          } else {
            state.brakeHeat = Math.max(0, state.brakeHeat - delta * 1.1);
          }
          const heat = state.brakeHeat;
          vp.brakeRotorMaterials.forEach((mat) => {
            if (heat > 0.05) {
              mat.emissive.setRGB(heat * 1.0, heat * 0.28, 0.0);
              mat.emissiveIntensity = heat * 3.5;
            } else {
              mat.emissive.setRGB(0, 0, 0);
              mat.emissiveIntensity = 0;
            }
          });

          // 2. Dynamic brake taillight intensity
          if (isBraking) {
            vp.taillightMaterial.color.setHex(0xff0025);
          } else {
            vp.taillightMaterial.color.setHex(0xbb0818);
          }

          // 3. Realistic chassis suspension body roll & pitch
          const stiffnessMod = 1 / Math.max(0.4, state.customSuspensionStiffness || 1.0);
          const targetRoll = -state.steerAngle * (Math.abs(state.speed) / 75) * 0.12 * stiffnessMod;
          const accelPitch = (isBoosting
            ? -0.05
            : input.forward
            ? -0.025
            : isBraking
            ? 0.06
            : 0) * stiffnessMod;
          const airPitch = state.isAirborne ? -0.12 : 0;
          const targetPitch = accelPitch + airPitch;

          vp.chassisRoll = THREE.MathUtils.lerp(vp.chassisRoll, targetRoll, delta * 9);
          vp.chassisPitch = THREE.MathUtils.lerp(vp.chassisPitch, targetPitch, delta * 9);

          vp.chassisGroup.rotation.z = vp.chassisRoll;
          vp.chassisGroup.rotation.x = vp.chassisPitch;

          // 4. Front wheel steering with realistic camber tilt
          vp.frontLeftWheel.rotation.y = state.steerAngle * 0.65;
          vp.frontRightWheel.rotation.y = state.steerAngle * 0.65;
          vp.frontLeftWheel.rotation.z = -state.steerAngle * 0.12;
          vp.frontRightWheel.rotation.z = -state.steerAngle * 0.12;

          // 5. Wheel spinning
          const wheelSpin = state.speed * delta * 4;
          vp.wheels.forEach((w) => {
            const spinner = w.children[0];
            if (spinner) spinner.rotation.x -= wheelSpin;
          });

          // 6. Cockpit steering wheel rotation & first-person visibility management
          if (vp.steeringWheel) {
            vp.steeringWheel.rotation.z = -state.steerAngle * 2.4;
          }
          if (vp.driverFigure) {
            // Hide seated 3D driver figure only when inside first-person cockpit view so camera never clips
            vp.driverFigure.visible =
              state.playerMode === 'driving' && state.cameraMode !== 'cockpit';
          }

          // 7. Cockpit live Motorsport TFT Digital Dashboard Display
          if (state.frameCount % 3 === 0 && vp.digitalDashCanvas && vp.digitalDashTexture) {
            const dCanvas = vp.digitalDashCanvas;
            const dCtx = dCanvas.getContext('2d');
            if (dCtx) {
              dCtx.fillStyle = '#050811';
              dCtx.fillRect(0, 0, 256, 128);

              // Outer Carbon/Cyan Bezel
              dCtx.strokeStyle = isBoosting ? '#f43f5e' : '#00e5ff';
              dCtx.lineWidth = 3;
              dCtx.strokeRect(3, 3, 250, 122);

              // Top 10-LED Sequential Shift Light Array
              const rpmNorm = Math.min(1, Math.max(0, (liveRpm - 1000) / 8000));
              const litLeds = Math.round(rpmNorm * 10);
              for (let i = 0; i < 10; i++) {
                dCtx.fillStyle =
                  i < litLeds
                    ? i < 5
                      ? '#10b981'
                      : i < 8
                      ? '#f59e0b'
                      : '#ef4444'
                    : 'rgba(255,255,255,0.12)';
                dCtx.fillRect(14 + i * 23, 10, 18, 8);
              }

              // Center Gear Indicator Box
              dCtx.fillStyle = isBoosting ? '#be123c' : '#1e293b';
              dCtx.fillRect(14, 26, 56, 66);
              dCtx.strokeStyle = '#f5c542';
              dCtx.lineWidth = 2;
              dCtx.strokeRect(14, 26, 56, 66);
              dCtx.fillStyle = '#f5c542';
              dCtx.font = '900 44px monospace';
              dCtx.textAlign = 'center';
              dCtx.fillText(calculatedGear === 0 ? 'R' : `${calculatedGear}`, 42, 74);

              // Digital Speed Readout & V10 RPM Counter
              dCtx.textAlign = 'left';
              dCtx.fillStyle = '#ffffff';
              dCtx.font = '900 38px monospace';
              dCtx.fillText(`${speedKmh}`, 82, 60);
              dCtx.fillStyle = '#38bdf8';
              dCtx.font = 'bold 14px monospace';
              dCtx.fillText('KM/H', 168, 58);

              dCtx.fillStyle = '#94a3b8';
              dCtx.font = 'bold 15px monospace';
              dCtx.fillText(`${liveRpm} RPM • V10`, 82, 86);

              // Bottom Live Rev Bar
              dCtx.fillStyle = 'rgba(255, 255, 255, 0.14)';
              dCtx.fillRect(14, 102, 228, 12);
              const revWidth = Math.min(228, Math.max(0, rpmNorm * 228));
              dCtx.fillStyle = rpmNorm > 0.85 || isBoosting ? '#ef4444' : '#00e5ff';
              dCtx.fillRect(14, 102, revWidth, 12);

              vp.digitalDashTexture.needsUpdate = true;
            }
          }

          // 8. Nitro twin exhaust flames & backfire ignition flashes
          if (state.backfireTimer > 0) {
            state.backfireTimer -= delta;
          }
          const isBackfiring = state.backfireTimer > 0;
          vp.exhaustFlames.forEach((mesh) => {
            const mat = mesh.material as THREE.MeshBasicMaterial;
            mat.opacity = isBoosting ? 0.95 : isBackfiring ? 0.9 : 0;
            if (isBackfiring && !isBoosting) {
              mat.color.setHex(0xff5500);
            } else {
              mat.color.setHex(0x00f0ff);
            }
            mesh.scale.set(1, 1 + Math.random() * 0.7, 1);
          });
        }

        // Dynamic underglow animation modes (solid, pulse, rainbow)
        if (state.underglowMesh && state.underglowLight) {
          const mode = state.customUnderglowMode || 'solid';
          if (mode === 'pulse') {
            const pulse = 0.25 + 0.75 * (Math.sin(time * 0.006) * 0.5 + 0.5);
            state.underglowLight.intensity = 4.0 * pulse;
            (state.underglowMesh.material as THREE.MeshBasicMaterial).opacity = 0.55 * pulse;
          } else if (mode === 'rainbow') {
            const hue = (time * 0.08) % 360;
            const rainbowHex = hslToHex(hue, 100, 52);
            state.underglowLight.color.set(rainbowHex);
            (state.underglowMesh.material as THREE.MeshBasicMaterial).color.set(rainbowHex);
            state.underglowLight.intensity = 3.8;
            (state.underglowMesh.material as THREE.MeshBasicMaterial).opacity = 0.55;
          } else {
            state.underglowLight.intensity = 3.5;
            (state.underglowMesh.material as THREE.MeshBasicMaterial).opacity = 0.5;
          }
        }
      }

      // ==========================================
      // MULTI-PERSPECTIVE CAMERA & IMPACT SHAKE
      // ==========================================
      if (state.camera && state.playerCar) {
        let targetCamX = 0;
        let targetCamY = 0;
        let targetCamZ = 0;
        let lookTargetX = 0;
        let lookTargetY = 0;
        let lookTargetZ = 0;

        const currentMode = state.cameraMode || 'chase';

        if (state.playerMode === 'onfoot') {
          // Dynamic over-the-shoulder third-person chase following pedestrian (tighter & clamped indoors)
          const isIndoors = Boolean(state.activeInteriorDef);
          const camDistance = isIndoors ? 2.55 : 3.6;
          const camHeight = isIndoors ? 1.68 : 1.95;
          targetCamX = state.charX - Math.sin(state.charHeading) * camDistance;
          targetCamZ = state.charZ - Math.cos(state.charHeading) * camDistance;
          targetCamY = state.charY + camHeight;
          if (state.activeInteriorDef) {
            const bnd = state.activeInteriorDef.bounds;
            targetCamX = THREE.MathUtils.clamp(targetCamX, bnd.minX + 0.25, bnd.maxX - 0.25);
            targetCamZ = THREE.MathUtils.clamp(targetCamZ, bnd.minZ + 0.25, bnd.maxZ - 0.25);
          }
          lookTargetX = state.charX + Math.sin(state.charHeading) * (isIndoors ? 3.2 : 4.5);
          lookTargetY = state.charY + 1.25;
          lookTargetZ = state.charZ + Math.cos(state.charHeading) * (isIndoors ? 3.2 : 4.5);
        } else if (state.isSettingsOpen) {
          // Studio Garage Showroom Turntable 360° Inspection Orbit
          if (!state.isOrbitDragging) {
            state.orbitAngle += delta * 0.35;
          }
          const orbitDist = state.orbitDistance || 6.4;
          const orbitPitch = state.orbitPitch || 0.32;
          const totalAngle = state.heading + state.orbitAngle;

          targetCamX = state.posX - Math.sin(totalAngle) * Math.cos(orbitPitch) * orbitDist;
          targetCamY = state.posY + Math.sin(orbitPitch) * orbitDist + 0.7;
          targetCamZ = state.posZ - Math.cos(totalAngle) * Math.cos(orbitPitch) * orbitDist;
          lookTargetX = state.posX;
          lookTargetY = state.posY + 0.65;
          lookTargetZ = state.posZ;
        } else if (currentMode === 'chase') {
          // Dynamic chase with high-G drift swing & corner apex look-ahead
          const camDistance = 8.4 + speedRatio * 3.2 + (state.boostPadTimer > 0 ? 1.4 : 0);
          const camHeight = 3.7 + speedRatio * 0.75;
          const lateralSwing = state.steerAngle * Math.min(1.6, speedRatio * 1.9);
          const perpX = Math.cos(state.heading);
          const perpZ = -Math.sin(state.heading);
          targetCamX = state.posX - Math.sin(state.heading) * camDistance + perpX * lateralSwing;
          targetCamZ = state.posZ - Math.cos(state.heading) * camDistance + perpZ * lateralSwing;
          targetCamY = state.posY + camHeight;
          // Look ahead slightly into the turn apex for intuitive cornering visibility
          const apexLead = state.steerAngle * Math.min(2.6, speedRatio * 3.0);
          lookTargetX = state.posX + Math.sin(state.heading) * 7.5 - perpX * apexLead;
          lookTargetY = state.posY + 1.25;
          lookTargetZ = state.posZ + Math.cos(state.heading) * 7.5 - perpZ * apexLead;
        } else if (currentMode === 'hood') {
          // Asphalt aerodynamic bumper perspective
          targetCamX = state.posX + Math.sin(state.heading) * 1.6;
          targetCamZ = state.posZ + Math.cos(state.heading) * 1.6;
          targetCamY = state.posY + 0.85;
          lookTargetX = state.posX + Math.sin(state.heading) * 18;
          lookTargetY = state.posY + 0.85;
          lookTargetZ = state.posZ + Math.cos(state.heading) * 18;
        } else if (currentMode === 'cockpit') {
          // Authentic driver-seat first-person cockpit perspective overlooking steering wheel & TFT dash
          const driverSideX = Math.cos(state.heading) * 0.36;
          const driverSideZ = -Math.sin(state.heading) * 0.36;
          targetCamX = state.posX - Math.sin(state.heading) * 0.18 + driverSideX;
          targetCamZ = state.posZ - Math.cos(state.heading) * 0.18 + driverSideZ;
          targetCamY = state.posY + 1.02;
          lookTargetX = state.posX + Math.sin(state.heading) * 14 + driverSideX * 0.6;
          lookTargetY = state.posY + 0.96;
          lookTargetZ = state.posZ + Math.cos(state.heading) * 14 + driverSideZ * 0.6;
        } else {
          // Tactical aerial drone surveillance
          targetCamX = state.posX - Math.sin(state.heading) * 18;
          targetCamZ = state.posZ - Math.cos(state.heading) * 18;
          targetCamY = state.posY + 26;
          lookTargetX = state.posX;
          lookTargetY = state.posY;
          lookTargetZ = state.posZ;
        }

        // Camera impact & stunt landing shake
        if (state.camShake > 0.01) {
          state.camShake = THREE.MathUtils.lerp(state.camShake, 0, delta * 6);
          targetCamX += (Math.random() - 0.5) * state.camShake * 1.6;
          targetCamY += (Math.random() - 0.5) * state.camShake * 1.6;
          targetCamZ += (Math.random() - 0.5) * state.camShake * 1.6;
        }

        // Smooth camera follow lerp
        const camLerpSpeed = currentMode === 'cockpit' || currentMode === 'hood' ? delta * 16 : delta * 7.8;
        state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetCamX, camLerpSpeed);
        state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetCamY, camLerpSpeed);
        state.camera.position.z = THREE.MathUtils.lerp(state.camera.position.z, targetCamZ, camLerpSpeed);

        state.camera.lookAt(lookTargetX, lookTargetY, lookTargetZ);

        // Subtle dynamic Dutch-angle banking roll during high-speed cornering in chase/hood view
        const targetBank =
          (currentMode === 'chase' || currentMode === 'hood') && state.playerMode === 'driving'
            ? -state.steerAngle * Math.min(0.062, speedRatio * 0.058)
            : 0;
        state.camBank = THREE.MathUtils.lerp(state.camBank, targetBank, delta * 6.5);
        if (Math.abs(state.camBank) > 0.0005) {
          state.camera.rotateZ(state.camBank);
        }

        // Dynamic FOV (expands smoothly at high speed, slipstream drafting, Turbo Pad & Beast Overdrive)
        const baseFov = currentMode === 'hood' ? 76 : currentMode === 'drone' ? 50 : 64;
        const beastFovBonus = state.isBeastMode ? 15 : 0;
        const turboFovBonus = state.boostPadTimer > 0 ? 11 : state.isDrafting ? 5 : 0;
        const targetFov = baseFov + speedRatio * 18 + beastFovBonus + turboFovBonus;
        state.camera.fov = THREE.MathUtils.lerp(state.camera.fov, targetFov, delta * 4.5);
        state.camera.updateProjectionMatrix();
      }

      // Smooth Dynamic Time-of-Day Lighting Shift (Daylight <-> Golden Hour Sunset <-> Kathmandu Night)
      const tod = timeOfDayRef.current;
      const envLerp = Math.min(1, delta * 3.8);
      const targetSkyHex =
        tod === 'daylight' ? 0x64b5f6 : tod === 'sunset' ? 0xc2410c : 0x080e1e;
      const targetFogHex =
        tod === 'daylight' ? 0xa7d8f9 : tod === 'sunset' ? 0xea580c : 0x0b1328;
      const targetFogDensity =
        tod === 'daylight' ? 0.0012 : tod === 'sunset' ? 0.0016 : 0.0024;
      const targetAmbHex =
        tod === 'daylight' ? 0xdbeafe : tod === 'sunset' ? 0xfed7aa : 0x1e293b;
      const targetAmbIntensity =
        tod === 'daylight' ? 1.6 : tod === 'sunset' ? 1.25 : 0.85;
      const targetDirHex =
        tod === 'daylight' ? 0xfff6e0 : tod === 'sunset' ? 0xff9e44 : 0x93c5fd;
      const targetDirIntensity =
        tod === 'daylight' ? 2.8 : tod === 'sunset' ? 2.6 : 1.15;
      const targetExposure =
        tod === 'daylight' ? 1.24 : tod === 'sunset' ? 1.26 : 1.18;
      const targetHeadlightIntensity =
        tod === 'daylight' ? 0.5 : tod === 'sunset' ? 2.8 : 5.2;
      const targetWaterHex =
        tod === 'daylight' ? 0x0284c7 : tod === 'sunset' ? 0x0369a1 : 0x052038;

      if (state.lodManager) {
        const atmoX = state.activeInteriorDef ? state.charX : state.posX;
        const atmoZ = state.activeInteriorDef ? state.charZ : state.posZ;
        state.lodManager.updateAtmosphere(
          timeOfDayRef.current,
          new THREE.Vector3(atmoX, 0, atmoZ)
        );
      }

      if (scene.background instanceof THREE.Color) {
        scene.background.lerp(new THREE.Color(targetSkyHex), envLerp);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(new THREE.Color(targetFogHex), envLerp);
        if (state.activeInteriorDef) {
          // Keep walk-in building interiors crisp and completely haze-free
          scene.fog.density = 0;
        } else if (state.weather === 'clear') {
          const qualityFogMult = (GRAPHICS_PRESETS[qualityRef.current] || GRAPHICS_PRESETS.medium).fogDensityMult;
          scene.fog.density = THREE.MathUtils.lerp(
            scene.fog.density,
            targetFogDensity * qualityFogMult,
            envLerp
          );
        }
      }
      if (state.ambientLight) {
        state.ambientLight.color.lerp(new THREE.Color(targetAmbHex), envLerp);
        state.ambientLight.intensity = THREE.MathUtils.lerp(
          state.ambientLight.intensity,
          targetAmbIntensity * 0.55,
          envLerp
        );
      }
      if (state.hemiLight) {
        const targetHemiSky =
          tod === 'daylight' ? 0x93c5fd : tod === 'sunset' ? 0xfb923c : 0x1e3a8a;
        const targetHemiGround =
          tod === 'daylight' ? 0x6b4c35 : tod === 'sunset' ? 0x451a03 : 0x0f172a;
        const targetHemiInt =
          tod === 'daylight' ? 0.95 : tod === 'sunset' ? 0.85 : 0.48;
        state.hemiLight.color.lerp(new THREE.Color(targetHemiSky), envLerp);
        state.hemiLight.groundColor.lerp(new THREE.Color(targetHemiGround), envLerp);
        state.hemiLight.intensity = THREE.MathUtils.lerp(
          state.hemiLight.intensity,
          targetHemiInt,
          envLerp
        );
      }
      if (state.dirLight) {
        state.dirLight.color.lerp(new THREE.Color(targetDirHex), envLerp);
        state.dirLight.intensity = THREE.MathUtils.lerp(
          state.dirLight.intensity,
          targetDirIntensity,
          envLerp
        );
      }
      renderer.toneMappingExposure = THREE.MathUtils.lerp(
        renderer.toneMappingExposure,
        targetExposure,
        envLerp
      );
      if (state.waterMesh) {
        const waterMat = state.waterMesh.material as THREE.MeshStandardMaterial;
        if (waterMat && waterMat.color) {
          waterMat.color.lerp(new THREE.Color(targetWaterHex), envLerp);
        }
      }
      state.headlights.forEach((h) => {
        h.intensity = THREE.MathUtils.lerp(h.intensity, targetHeadlightIntensity, envLerp);
      });

      // Render Three.js Scene
      renderer.render(scene, camera);

      // Periodically update UI stats state (every 4 frames)
      if (state.frameCount % 4 === 0) {
        // Determine current district
        const currentDist =
          DISTRICTS.find(
            (d) =>
              state.posX >= d.bounds.minX &&
              state.posX <= d.bounds.maxX &&
              state.posZ >= d.bounds.minZ &&
              state.posZ <= d.bounds.maxZ
          )?.name || 'Kathmandu Valley';

        // Lateral G and 4-Corner Suspension Compression
        const liveLateralG = parseFloat(
          Math.min(
            2.6,
            Math.abs(state.steerAngle) * (speedKmh / 115) * (isDriftingNow ? 1.35 : 0.95)
          ).toFixed(2)
        );

        // 4-Corner Damper Compression % (0-100)
        const baseComp = state.isAirborne ? 6 : 44;
        const pitchTransfer = state.isAirborne
          ? 0
          : input.backward && state.speed > 2
          ? 22 // Nose dive under braking
          : isBoosting
          ? -18 // Rear squat under nitro
          : input.forward
          ? -11 // Rear squat under throttle
          : 0;
        const rollTransfer = state.isAirborne
          ? 0
          : state.steerAngle * Math.min(26, (speedKmh / 150) * 22);
        const roadRipple = state.isAirborne
          ? 0
          : Math.sin(time * 0.025 + state.posX * 0.5) * Math.min(6, speedKmh * 0.025);

        const clampComp = (v: number) => Math.round(Math.max(4, Math.min(98, v)));
        const liveSuspension = {
          fl: clampComp(baseComp + pitchTransfer + rollTransfer + roadRipple),
          fr: clampComp(baseComp + pitchTransfer - rollTransfer - roadRipple),
          rl: clampComp(baseComp - pitchTransfer + rollTransfer - roadRipple),
          rr: clampComp(baseComp - pitchTransfer - rollTransfer + roadRipple),
        };

        // Pay 'n' Spray Garage & Enterable Building Proximity Check
        const playerCurrX = state.playerMode === 'onfoot' ? state.charX : state.posX;
        const playerCurrZ = state.playerMode === 'onfoot' ? state.charZ : state.posZ;
        const distToGarage = Math.hypot(
          playerCurrX - REPAIR_SHOP_LOCATION.x,
          playerCurrZ - REPAIR_SHOP_LOCATION.z
        );
        const isNearGarage = !state.activeBuilding && distToGarage < REPAIR_SHOP_LOCATION.radius;
        if (isNearGarage !== isNearRepairShop) {
          setIsNearRepairShop(isNearGarage);
        }
        if (state.repairBeacon) {
          state.repairBeacon.update(delta, time);
        }

        // Gently rotate glowing doorway diamonds and find nearest enterable building
        if (!state.activeBuilding && state.buildingEntrances.length > 0) {
          const tSec = time * 0.001;
          for (let i = 0; i < state.entranceMarkers.length; i++) {
            const m = state.entranceMarkers[i];
            m.rotation.y += delta * 2.2;
            m.position.y = (m.userData.baseY ?? 1.8) + Math.sin(tSec * 2.6 + i) * 0.14;
          }

          let closestEntrance: BuildingEntrance | null = null;
          let closestDist = 9.5;
          for (let i = 0; i < state.buildingEntrances.length; i++) {
            const ent = state.buildingEntrances[i];
            const d = Math.hypot(playerCurrX - ent.doorPos.x, playerCurrZ - ent.doorPos.z);
            if (d < closestDist) {
              closestDist = d;
              closestEntrance = ent;
            }
          }
          state.nearBuildingEntrance = closestEntrance;
        } else {
          state.nearBuildingEntrance = null;
        }

        // GTA Active Mission Tracking & Objectives
        if (state.activeMission) {
          state.activeMission.timeRemainingSec -= delta * 0.25; // 4 frames call
          if (state.missionBeacon) {
            state.missionBeacon.update(delta, time);
          }

          if (state.activeMission.timeRemainingSec <= 0) {
            soundEngine.playMissionJingle('fail');
            if (state.missionBeacon) state.missionBeacon.hide();
            setEventAlert({
              title: 'MISSION FAILED: TIME EXPIRED',
              subtitle: `${state.activeMission.title} • Target lost`,
              color: 'text-red-400',
            });
            state.activeMission = null;
            setActiveMission(null);
            setTimeout(() => setEventAlert(null), 3000);
          } else {
            let isMissionDone = false;
            if (state.activeMission.objectiveType === 'delivery') {
              const distToDrop = Math.hypot(
                playerCurrX - state.activeMission.targetPos.x,
                playerCurrZ - state.activeMission.targetPos.z
              );
              if (distToDrop < 9.5) {
                isMissionDone = true;
              }
            } else if (state.activeMission.objectiveType === 'evade_police') {
              if (state.activeMission.timeRemainingSec <= 1) {
                isMissionDone = true;
              }
            } else if (state.activeMission.objectiveType === 'airtime') {
              if (state.airtimeClock >= 4.0 || state.activeMission.progress >= 4.0) {
                isMissionDone = true;
              }
            }

            if (isMissionDone && state.activeMission) {
              const wonCash = state.activeMission.rewardCash;
              const wonScore = state.activeMission.rewardScore;
              state.cash += wonCash;
              state.score += wonScore;
              setCash(state.cash);
              soundEngine.playCashRegisterChime();
              soundEngine.playMissionJingle('complete');
              if (state.missionBeacon) state.missionBeacon.hide();
              setEventAlert({
                title: 'MISSION ACCOMPLISHED!',
                subtitle: `+Rs. ${wonCash.toLocaleString()} NPR Bounty • +${wonScore.toLocaleString()} Score Bonus!`,
                color: 'text-emerald-400',
              });
              setTimeout(() => setEventAlert(null), 4000);
              state.activeMission = null;
              setActiveMission(null);
              if (state.wantedLevel > 0) {
                state.wantedLevel = 0;
                setWantedLevel(0);
                soundEngine.setPoliceSiren(false);
              }
            }
          }
        }

        // Wanted Heat Evade Cooldown
        if (state.wantedLevel > 0) {
          state.policeEvadeClock += delta * 0.25;
          if (state.policeEvadeClock > 20.0) {
            state.policeEvadeClock = 0;
            state.wantedLevel = Math.max(0, state.wantedLevel - 1);
            setWantedLevel(state.wantedLevel);
            if (state.wantedLevel === 0) {
              soundEngine.setPoliceSiren(false);
              setEventAlert({
                title: 'PURSUIT EVADED • HEAT LOST!',
                subtitle: 'Police lost your trail • Clean status restored',
                color: 'text-emerald-400',
              });
              setTimeout(() => setEventAlert(null), 3000);
            }
          }
        } else {
          state.policeEvadeClock = 0;
        }

        setStats({
          speedKmh: state.playerMode === 'onfoot' ? Math.round(state.charSpeed * 3.6) : speedKmh,
          distanceKm: parseFloat(state.distance.toFixed(2)),
          score: state.score,
          multiplier: parseFloat(state.multiplier.toFixed(1)),
          nitroPercent: Math.round(state.nitro),
          gear: state.playerMode === 'onfoot' ? 0 : calculatedGear,
          rpm: state.playerMode === 'onfoot' ? 0 : liveRpm,
          driftAngleDeg: liveDriftAngleDeg,
          lateralG: liveLateralG,
          suspension: liveSuspension,
          isBoosting: isBoosting || state.boostPadTimer > 0,
          isDrifting: isDriftingNow,
          isDrafting: state.isDrafting,
          boostPadActive: state.boostPadTimer > 0,
          driftPoints: state.driftScoreAccum,
          airtime: parseFloat(state.airtimeClock.toFixed(2)),
          lastStuntText: state.isAirborne ? 'AIRBORNE' : '',
          health: state.health,
          cubesFound: state.cubesCollected,
          totalCubes: 15,
          district: state.activeBuilding ? state.activeBuilding.name : currentDist,
          timeOfDay: timeOfDayRef.current,
          cameraMode: state.cameraMode,
          weather: state.weather,
          vehicleTune: state.vehicleTune,
          nearMissCount: state.nearMissCount || 0,
          radioStation: radioStation,
          isRadioPlaying: soundEngine.isRadioActive(),
          raceActive: state.raceActive,
          raceLapTime: parseFloat(((time - state.raceStartTime) / 1000).toFixed(1)),
          raceCheckpoint: state.raceCheckpointIdx + 1,
          totalCheckpoints: CIRCUIT_CHECKPOINTS.length,
          playerPos: {
            x: state.playerMode === 'onfoot' ? state.charX : state.posX,
            z: state.playerMode === 'onfoot' ? state.charZ : state.posZ,
            heading: state.playerMode === 'onfoot' ? state.charHeading : state.heading,
          },
          isCruising: Boolean(state.isCruising),
          fps: 60,
          playerMode: state.playerMode,
          wantedLevel: state.wantedLevel,
          cash: state.cash,
          carScratchDamage: state.carScratchDamage,
          activeMission: state.activeMission,
          nearVehiclePrompt:
            state.playerMode === 'onfoot' && !state.activeBuilding
              ? Math.hypot(state.charX - state.posX, state.charZ - state.posZ) < 6.0
                ? 'Apex Hypercar'
                : null
              : null,
          gameMode: state.gameMode,
          isNearRepairShop: isNearGarage,
          isBeastMode: state.isBeastMode,
          beastEnergy: Math.round(state.beastEnergy),
          activeBuilding: state.activeBuilding,
          nearBuildingEntrance: state.nearBuildingEntrance,
          nearInteriorHotspot: state.nearInteriorHotspot,
          activeDialogue: state.activeDialogue,
          vsRace: state.vsRaceState,
        });

        if (state.score > highScoreRef.current) {
          highScoreRef.current = state.score;
          setHighScore(state.score);
          recordLeaderboardMilestone('total_score', state.score, state.posX, state.posZ);
        } else if (
          state.score >= 1000 &&
          state.score > leaderboardRef.current.personalBests.totalScore + 250
        ) {
          recordLeaderboardMilestone('total_score', state.score, state.posX, state.posZ);
        }
      }
    };

    animationId = requestAnimationFrame(gameLoop);
    engineRef.current.animationFrameId = animationId;

    return () => {
      container.removeEventListener('pointerdown', unlockAudio);
      container.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      cancelAnimationFrame(animationId);
      resizeObserver.disconnect();
      soundEngine.stopEngine();
      particleManager.dispose();
      driftTrail.dispose();
      trafficSys.dispose();
      vsRacingSys.dispose();
      envTextureRef.current = null;
      envRT.dispose();
      pmremGenerator.dispose();
      renderer.dispose();
    };
  }, [createPlayerCar, selectedPreset, recordLeaderboardMilestone, applyGraphicsQualityToEngine]);

  // Sync settings and portal modal open status with 3D turntable camera
  useEffect(() => {
    engineRef.current.isSettingsOpen =
      showSettingsMenu ||
      showSpecsModal ||
      showWiningFreeModal ||
      showHireModal ||
      showCharacterModal ||
      showVsRaceModal;
  }, [
    showSettingsMenu,
    showSpecsModal,
    showWiningFreeModal,
    showHireModal,
    showCharacterModal,
    showVsRaceModal,
  ]);

  // Real-time Vehicle Tuning & Optics Customizer
  const handleUpdateCustomization = useCallback((updated: CarCustomization) => {
    setCustomization(updated);
    customizationRef.current = updated;
    const engine = engineRef.current;
    engine.customAccelMult = updated.accelMult;
    engine.customHandlingMult = updated.handlingMult;
    engine.customTopSpeedMult = updated.topSpeedMult;
    engine.customBrakingMult = updated.brakingMult;
    engine.customSuspensionHeight = updated.suspensionHeight;
    engine.customSuspensionStiffness = updated.suspensionStiffness;
    engine.customUnderglowMode = updated.underglowMode;

    if (engine.vehicleParts) {
      // Adjust chassis stance height relative to wheels
      engine.vehicleParts.chassisGroup.position.y = (updated.suspensionHeight - 1.0) * 0.12;
    }

    if (engine.carBodyMaterial) {
      engine.carBodyMaterial.color.set(updated.bodyColor);
      engine.carBodyMaterial.metalness = updated.metalness;
      engine.carBodyMaterial.roughness = updated.roughness;
    }
    if (engine.underglowLight) {
      engine.underglowLight.color.set(updated.underglowColor);
    }
    if (engine.underglowMesh) {
      (engine.underglowMesh.material as THREE.MeshBasicMaterial).color.set(updated.underglowColor);
    }
  }, []);

  const handleResetDefaults = useCallback(() => {
    handleUpdateCustomization(DEFAULT_CAR_CUSTOMIZATION);
  }, [handleUpdateCustomization]);

  // Car Color Customizer
  const handleSelectPreset = (preset: CarColorPreset) => {
    setSelectedPreset(preset);
    handleUpdateCustomization({
      ...customizationRef.current,
      bodyColor: preset.bodyColor,
      accentColor: preset.accentColor,
      underglowColor: preset.underglowColor,
      metalness: preset.metalness,
      roughness: preset.roughness,
    });
  };

  const startGame = () => {
    setIsGameOver(false);
    setIsPlaying(true);
    soundEngine.startEngine();
    const state = engineRef.current;
    state.speed = 15;
    state.health = 100;
  };

  const startStreetCircuit = () => {
    const state = engineRef.current;
    state.raceActive = true;
    state.raceCheckpointIdx = 0;
    state.raceStartTime = performance.now();
    soundEngine.playCheckpointSound();
    setEventAlert({
      title: 'CIRCUIT TIME ATTACK INITIATED!',
      subtitle: 'Drive through glowing gates in order to set the lap record',
      color: 'text-emerald-400',
    });
    setTimeout(() => setEventAlert(null), 3500);
  };

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-[100dvh] overflow-hidden bg-[#06070a] transition-all select-none touch-none ${
        isMaximized ? 'fixed inset-0 z-50 rounded-none border-none' : 'w-full h-full'
      }`}
    >
      {/* Three.js 4K Canvas */}
      <canvas ref={canvasRef} className="w-full h-full block touch-none select-none" />

      {/* High-Fidelity HUD Overlay (Speedometer, Gear Indicator, Mini-Map Radar & Native Mobile Controls) */}
      <GameHud
        stats={stats}
        quality={quality}
        timeOfDay={timeOfDay}
        isMuted={isMuted}
        isMaximized={isMaximized}
        screenFlash={Boolean(screenFlash)}
        eventAlert={eventAlert}
        cubesState={cubesState}
        activeInputRef={activeInput}
        onFireTouchStart={handleFireTouchStart}
        onFireTouchEnd={handleFireTouchEnd}
        onToggleAim={handleToggleAim}
        onCycleWeapon={handleCycleWeapon}
        onReload={handleReload}
        onJoystickMove={handleJoystickMove}
        onJoystickEnd={handleJoystickEnd}
        onToggleTimeOfDay={toggleTimeOfDay}
        onStartCircuit={startStreetCircuit}
        onResetCar={resetCarPosition}
        onToggleMute={toggleMute}
        onToggleMaximize={onToggleMaximize}
        onToggleCamera={toggleCameraMode}
        onToggleWeather={toggleWeather}
        onToggleTune={toggleVehicleTune}
        onToggleRadio={toggleRadio}
        onToggleCruise={toggleCruise}
        onQuickBoost={handleQuickBoost}
        onHonkHorn={handleHonkHorn}
        onOpenSpecs={() => setShowSettingsMenu(true)}
        onOpenSettings={() => setShowSettingsMenu(true)}
        onOpenLeaderboard={handleOpenLeaderboard}
        onOpenWiningFree={() => setShowWiningFreeModal(true)}
        onOpenHire={() => setShowHireModal(true)}
        onOpenReel={() => setShowShowcaseReel(true)}
        onOpenSeoList={() => setShowSeoListModal(true)}
        onToggleVehicleEntry={handleToggleVehicleEntry}
        onOpenMissions={() => setShowMissionModal(true)}
        onRepairCar={handleRepairCar}
        onPunchAction={handlePunch}
        onToggleBeastMode={handleToggleBeastMode}
        onToggleRotateScreen={handleToggleRotateScreen}
        onToggleTiltSteering={handleToggleTiltSteering}
        onChangeQuality={handleChangeQuality}
        selectedCharacterId={selectedCharacterId}
        onOpenCharacters={() => setShowCharacterModal(true)}
        onOpenVsRace={() => setShowVsRaceModal(true)}
        onStartVsRace={handleStartVsRace}
        onSelectCharacter={handleSelectCharacter}
        onEnterBuilding={handleEnterBuilding}
        onExitBuilding={handleExitBuilding}
        onInteractHotspot={handleInteractHotspot}
        onDismissDialogue={handleDismissDialogue}
        landmarkBuildings={landmarkBuildings}
        isVirtualLandscape={isVirtualLandscape}
        isTiltSteering={isTiltSteering}
        isMobileDevice={isMobileDevice}
        isPortrait={isPortrait}
        personalBests={leaderboard.personalBests}
        recentRecord={recentRecord}
        hasUnreadRecord={hasUnreadRecord}
        showRecordToast={showRecordToast}
        onDismissRecordToast={() => setShowRecordToast(false)}
      />

      {/* Politician VS Politician Grand Prix Matchup & Podium Standings Modal */}
      <PoliticianVsRaceModal
        isOpen={showVsRaceModal}
        onClose={() => setShowVsRaceModal(false)}
        selectedCharacterId={selectedCharacterId}
        defaultRivalId={defaultRivalId}
        vsRaceState={stats.vsRace}
        onStartVsRace={handleStartVsRace}
        onStopVsRace={handleStopVsRace}
      />

      {/* Nepali Political Figures & Drivers Character Selector */}
      <CharacterSelectModal
        isOpen={showCharacterModal}
        onClose={() => setShowCharacterModal(false)}
        selectedCharacterId={selectedCharacterId}
        onSelectCharacter={handleSelectCharacter}
        onOpenVsRace={() => setShowVsRaceModal(true)}
        playerMode={playerMode}
        onEnterOnFootMode={() => {
          if (engineRef.current.playerMode === 'driving') {
            handleToggleVehicleEntry();
          }
        }}
      />

      {/* GTA Underground Missions & Game Modes Hub */}
      <GtaMissionModal
        isOpen={showMissionModal}
        onClose={() => setShowMissionModal(false)}
        activeMission={activeMission}
        onStartMission={handleStartMission}
        onCancelMission={handleCancelMission}
        gameMode={gameMode}
        onSelectGameMode={handleSelectGameMode}
        cash={cash}
        carScratchDamage={carScratchDamage}
        wantedLevel={wantedLevel}
        onRepairCar={handleRepairCar}
      />

      {/* wining.free / wining free Official Showcase Modal */}
      <WiningFreeModal
        isOpen={showWiningFreeModal}
        onClose={() => setShowWiningFreeModal(false)}
        onOpenHire={() => {
          setShowWiningFreeModal(false);
          setShowHireModal(true);
        }}
        onOpenReel={() => {
          setShowWiningFreeModal(false);
          setShowShowcaseReel(true);
        }}
        onApplyGoldSpec={() => {
          handleUpdateCustomization({
            ...customization,
            bodyColor: '#eab308',
            accentColor: '#fef08a',
            underglowColor: '#eab308',
          });
          setScreenFlash('#eab308');
          setTimeout(() => setScreenFlash(null), 300);
        }}
        onRefillNitro={() => {
          engineRef.current.nitro = 100;
          setStats((prev) => ({ ...prev, nitroPercent: 100 }));
          setScreenFlash('#06b6d4');
          setTimeout(() => setScreenFlash(null), 300);
        }}
      />

      {/* Hire Developer Utsav Rijal Portfolio Modal */}
      <HireDeveloperModal
        isOpen={showHireModal}
        onClose={() => setShowHireModal(false)}
        onOpenWiningFree={() => {
          setShowHireModal(false);
          setShowWiningFreeModal(true);
        }}
      />

      {/* 4K Cinematic Promo Reel & Video Showcase (wining.free.je) */}
      <ApexShowcaseReel
        isOpen={showShowcaseReel}
        onClose={() => setShowShowcaseReel(false)}
        onPlayGame={() => {
          setShowShowcaseReel(false);
          if (!isPlaying && !isGameOver) startGame();
        }}
      />

      {/* Persistent High-Score & Telemetry Leaderboard Overlay Modal */}
      <LeaderboardModal
        isOpen={showLeaderboardModal}
        onClose={() => setShowLeaderboardModal(false)}
        leaderboard={leaderboard}
        recentRecord={recentRecord}
        currentScore={stats.score}
        currentDriftPoints={stats.driftPoints}
        currentDistrict={stats.district}
        onUpdateCallsign={handleUpdateCallsign}
        onResetLeaderboard={handleResetLeaderboard}
        onStartCircuit={startStreetCircuit}
      />

      {/* In-Game Vehicle Settings, Custom Paint, Graphics Tier & Performance Tuning Dyno */}
      <SettingsMenu
        isOpen={showSettingsMenu || showSpecsModal}
        onClose={() => {
          setShowSettingsMenu(false);
          setShowSpecsModal(false);
        }}
        customization={customization}
        onUpdateCustomization={handleUpdateCustomization}
        onResetDefaults={handleResetDefaults}
        presets={COLOR_PRESETS}
        quality={quality}
        onChangeQuality={handleChangeQuality}
      />

      {/* Master SEO Directory & Feature List Modal [K] */}
      <SeoListModal
        isOpen={showSeoListModal}
        onClose={() => setShowSeoListModal(false)}
        onStartCircuit={startStreetCircuit}
        onOpenSettings={() => setShowSettingsMenu(true)}
        onOpenMissions={() => setShowMissionModal(true)}
        onOpenLeaderboard={handleOpenLeaderboard}
      />

      {/* Native App Start Screen Overlay */}
      {!isPlaying && !isGameOver && (
        <div className="absolute inset-0 z-30 bg-black/75 backdrop-blur-md flex flex-col items-center justify-center p-5 text-center app-safe-pad">
          <div className="max-w-sm w-full space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex flex-col items-center space-y-2.5">
              <img
                src="/pwa-192x192.png"
                alt="Apex Horizon: Nepal"
                width={72}
                height={72}
                className="w-18 h-18 rounded-2xl border border-white/15 shadow-2xl"
              />
              <p className="text-xs font-medium text-rose-300 tracking-wide">
                Himalayan 3D Open World · Nepal
              </p>
              <h2 className="text-3xl font-black font-display tracking-tight text-white">
                Apex Horizon: Nepal
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Drive Kathmandu Durbar &amp; Thamel, Boudhanath Stupa, Dharahara, Pokhara Phewa Lake, Nagarkot Ridge &amp; Prithvi Highway.
              </p>
            </div>

            {/* Graphics Quality & Character Quick Setup */}
            <div className="bg-[#10131b]/90 border border-white/10 rounded-2xl p-3.5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Graphics</span>
                <span className="text-amber-300 font-semibold">
                  {GRAPHICS_PRESETS[quality]?.tagline}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-black/50 border border-white/10">
                {(['low', 'medium', 'high', 'ultra'] as GraphicQuality[]).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => handleChangeQuality(tier)}
                    className={`min-h-[38px] rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                      quality === tier
                        ? 'bg-rose-600 text-white shadow'
                        : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    {GRAPHICS_PRESETS[tier].label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setShowCharacterModal(true)}
                className="w-full min-h-[42px] px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 flex items-center justify-between text-xs cursor-pointer"
              >
                <span className="text-slate-400">Character</span>
                <span className="text-white font-semibold">
                  {getCharacterProfile(selectedCharacterId).name} · Change
                </span>
              </button>
            </div>

            {/* Car Color Spec Picker */}
            <div className="bg-[#10131b]/90 border border-white/10 rounded-2xl p-4 space-y-3">
              <div className="text-xs text-slate-400 flex items-center justify-between">
                <span>Paint Finish</span>
                <span className="text-rose-300 font-semibold">{selectedPreset.name}</span>
              </div>
              <div className="flex items-center justify-center gap-3">
                {COLOR_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`w-11 h-11 rounded-xl border-2 transition-all p-0.5 relative cursor-pointer ${
                      selectedPreset.id === preset.id
                        ? 'border-white scale-110 shadow-lg'
                        : 'border-transparent opacity-75 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: preset.bodyColor }}
                    title={preset.name}
                    aria-label={preset.name}
                  >
                    {selectedPreset.id === preset.id && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-2.5 h-2.5 rounded-full bg-white" />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Primary Launch & Install Actions */}
            <div className="space-y-2.5">
              <button
                id="start-open-world-race-btn"
                type="button"
                onClick={startGame}
                className="w-full min-h-[52px] py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm font-display tracking-wide transition-all shadow-lg active:scale-[0.98] flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>Play Now</span>
              </button>

              <PWAInstallButton variant="primary" />
            </div>

            {highScore > 0 && (
              <div className="inline-flex items-center gap-2 text-xs font-mono tabular-nums text-amber-300">
                <Trophy className="w-3.5 h-3.5" />
                <span>Best Score · {highScore.toLocaleString()} PTS</span>
              </div>
            )}
          </div>
        </div>
      )}

    </div>
  );
}
