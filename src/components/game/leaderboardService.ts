import { TimeOfDay, VehicleTune, WeatherType } from './gameTypes';

export type LeaderboardCategory =
  | 'drift_combo'
  | 'total_score'
  | 'lap_time'
  | 'speed_trap'
  | 'airtime';

export interface LeaderboardEntry {
  id: string;
  driverName: string;
  isPlayer: boolean;
  category: LeaderboardCategory;
  value: number;
  district: string;
  vehicleTune: VehicleTune;
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  timestamp: string;
  isSessionNew?: boolean;
  deltaText?: string;
}

export interface DistrictRecord {
  district: string;
  bestScore: number;
  bestDriftCombo: number;
  topSpeedKmh: number;
  fastestLapSec: number | null;
  holderName: string;
  isPlayerHolder: boolean;
  updatedAt: string;
  isSessionNew?: boolean;
}

export interface PersonalBests {
  totalScore: number;
  bestDriftCombo: number;
  fastestLapSec: number | null;
  topSpeedKmh: number;
  longestAirtimeSec: number;
}

export interface DailyLapRecord {
  dateKey: string;
  dayLabel: string;
  shortDate: string;
  bestLapSec: number;
  lapsCompleted: number;
  vehicleTune: VehicleTune;
  weather: WeatherType;
  isPlayerRecorded?: boolean;
  isSessionNew?: boolean;
}

export interface RecentRecordEvent {
  id: string;
  category: LeaderboardCategory;
  categoryLabel: string;
  formattedValue: string;
  deltaText: string;
  rank: number | null;
  district: string;
  timestampMs: number;
}

export interface LeaderboardState {
  driverCallsign: string;
  entries: LeaderboardEntry[];
  districtRecords: Record<string, DistrictRecord>;
  personalBests: PersonalBests;
  dailyLapHistory: DailyLapRecord[];
  sessionUpdatedCategories?: Partial<Record<LeaderboardCategory, boolean>>;
}

export const RIVAL_TRACK_RECORD_SEC = 41.45;

const STORAGE_KEY = 'apex_horizon_nepal_4k_leaderboard_v1';
const LEGACY_HIGH_SCORE_KEY = 'velocity_4k_openworld_high';

export const METROPOLIS_DISTRICTS = [
  'Kathmandu Durbar & Thamel',
  'Pokhara Lakeside & Phewa',
  'Birgunj Dry Port & Freight',
  'Nagarkot Ridge & Viewpoint',
  'Prithvi Highway Drag Strip',
] as const;

export function formatLapTimePrecise(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '--:--.--';
  const mins = Math.floor(seconds / 60);
  const remSecs = seconds % 60;
  const wholeSecs = Math.floor(remSecs);
  const hundredths = Math.round((remSecs - wholeSecs) * 100)
    .toString()
    .padStart(2, '0');
  return `${mins.toString().padStart(2, '0')}:${wholeSecs.toString().padStart(2, '0')}.${hundredths}`;
}

export function formatMetricValue(category: LeaderboardCategory, value: number): string {
  switch (category) {
    case 'drift_combo':
    case 'total_score':
      return `${Math.round(value).toLocaleString()} PTS`;
    case 'lap_time':
      return formatLapTimePrecise(value);
    case 'speed_trap':
      return `${Math.round(value)} KM/H`;
    case 'airtime':
      return `${value.toFixed(2)}s`;
  }
}

export function getCategoryTheme(category: LeaderboardCategory | 'district') {
  switch (category) {
    case 'drift_combo':
    case 'total_score':
      return {
        accentText: 'text-amber-300',
        accentBorder: 'border-amber-400/50',
        accentBg: 'bg-amber-500/15',
        rowGlowClass:
          'bg-gradient-to-r from-amber-500/[0.16] via-amber-500/[0.06] to-transparent shadow-[inset_3px_0_0_#f59e0b,0_0_24px_-4px_rgba(245,158,11,0.28)]',
        cardGlowClass:
          'border-amber-400/60 bg-amber-500/[0.10] shadow-[0_0_20px_-3px_rgba(245,158,11,0.32)]',
        badgeText: 'text-amber-300',
        hex: '#f59e0b',
      };
    case 'lap_time':
      return {
        accentText: 'text-emerald-300',
        accentBorder: 'border-emerald-400/50',
        accentBg: 'bg-emerald-500/15',
        rowGlowClass:
          'bg-gradient-to-r from-emerald-500/[0.16] via-emerald-500/[0.06] to-transparent shadow-[inset_3px_0_0_#10b981,0_0_24px_-4px_rgba(16,185,129,0.28)]',
        cardGlowClass:
          'border-emerald-400/60 bg-emerald-500/[0.10] shadow-[0_0_20px_-3px_rgba(16,185,129,0.32)]',
        badgeText: 'text-emerald-300',
        hex: '#10b981',
      };
    case 'speed_trap':
      return {
        accentText: 'text-cyan-300',
        accentBorder: 'border-cyan-400/50',
        accentBg: 'bg-cyan-500/15',
        rowGlowClass:
          'bg-gradient-to-r from-cyan-500/[0.16] via-cyan-500/[0.06] to-transparent shadow-[inset_3px_0_0_#06b6d4,0_0_24px_-4px_rgba(6,182,212,0.28)]',
        cardGlowClass:
          'border-cyan-400/60 bg-cyan-500/[0.10] shadow-[0_0_20px_-3px_rgba(6,182,212,0.32)]',
        badgeText: 'text-cyan-300',
        hex: '#06b6d4',
      };
    case 'airtime':
    case 'district':
      return {
        accentText: 'text-purple-300',
        accentBorder: 'border-purple-400/50',
        accentBg: 'bg-purple-500/15',
        rowGlowClass:
          'bg-gradient-to-r from-purple-500/[0.16] via-purple-500/[0.06] to-transparent shadow-[inset_3px_0_0_#a855f7,0_0_24px_-4px_rgba(168,85,247,0.28)]',
        cardGlowClass:
          'border-purple-400/60 bg-purple-500/[0.10] shadow-[0_0_20px_-3px_rgba(168,85,247,0.32)]',
        badgeText: 'text-purple-300',
        hex: '#a855f7',
      };
  }
}

const WEEKDAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function createInitialDailyLapHistory(playerFastestLapSec: number | null = null): DailyLapRecord[] {
  const baselineTemplate: Array<{
    daysAgo: number;
    bestLapSec: number;
    lapsCompleted: number;
    vehicleTune: VehicleTune;
    weather: WeatherType;
  }> = [
    { daysAgo: 6, bestLapSec: 47.84, lapsCompleted: 2, vehicleTune: 'drift', weather: 'clear' },
    { daysAgo: 5, bestLapSec: 46.52, lapsCompleted: 3, vehicleTune: 'hyper', weather: 'clear' },
    { daysAgo: 4, bestLapSec: 45.88, lapsCompleted: 2, vehicleTune: 'hyper', weather: 'rain' },
    { daysAgo: 3, bestLapSec: 44.65, lapsCompleted: 4, vehicleTune: 'hyper', weather: 'clear' },
    { daysAgo: 2, bestLapSec: 43.78, lapsCompleted: 3, vehicleTune: 'drift', weather: 'clear' },
    { daysAgo: 1, bestLapSec: 43.06, lapsCompleted: 5, vehicleTune: 'hyper', weather: 'clear' },
    { daysAgo: 0, bestLapSec: 42.38, lapsCompleted: 4, vehicleTune: 'hyper', weather: 'clear' },
  ];

  const now = new Date();
  return baselineTemplate.map((item) => {
    const d = new Date(now);
    d.setDate(now.getDate() - item.daysAgo);
    const dateKey = d.toISOString().slice(0, 10);
    const dayLabel = item.daysAgo === 0 ? 'Today' : WEEKDAY_NAMES[d.getDay()];
    const shortDate = `${MONTH_NAMES[d.getMonth()]} ${d.getDate()}`;
    const isToday = item.daysAgo === 0;
    const effectiveLap =
      isToday && playerFastestLapSec !== null && playerFastestLapSec > 0
        ? parseFloat(Math.min(playerFastestLapSec, item.bestLapSec).toFixed(2))
        : item.bestLapSec;

    return {
      dateKey,
      dayLabel,
      shortDate,
      bestLapSec: effectiveLap,
      lapsCompleted: item.lapsCompleted,
      vehicleTune: item.vehicleTune,
      weather: item.weather,
      isPlayerRecorded: isToday && playerFastestLapSec !== null,
      isSessionNew: false,
    };
  });
}

function normalizeDailyLapHistory(
  existing: DailyLapRecord[] | undefined,
  playerFastestLapSec: number | null
): DailyLapRecord[] {
  const fresh7Days = createInitialDailyLapHistory(playerFastestLapSec);
  if (!existing || !Array.isArray(existing) || existing.length === 0) {
    return fresh7Days;
  }

  const byDate = new Map<string, DailyLapRecord>();
  for (const item of existing) {
    if (item && item.dateKey && Number.isFinite(item.bestLapSec)) {
      byDate.set(item.dateKey, { ...item, isSessionNew: false });
    }
  }

  return fresh7Days.map((slot, idx) => {
    const match = byDate.get(slot.dateKey);
    if (match) {
      const isToday = idx === fresh7Days.length - 1;
      const syncedBest =
        isToday && playerFastestLapSec !== null && playerFastestLapSec < match.bestLapSec
          ? parseFloat(playerFastestLapSec.toFixed(2))
          : match.bestLapSec;
      return {
        ...slot,
        bestLapSec: syncedBest,
        lapsCompleted: match.lapsCompleted || slot.lapsCompleted,
        vehicleTune: match.vehicleTune || slot.vehicleTune,
        weather: match.weather || slot.weather,
        isPlayerRecorded: match.isPlayerRecorded ?? slot.isPlayerRecorded,
        isSessionNew: false,
      };
    }
    return slot;
  });
}

function createInitialSeedEntries(): LeaderboardEntry[] {
  return [
    // Drift Combo Standings
    {
      id: 'seed-drift-1',
      driverName: 'Utsav Rijal [DEV]',
      isPlayer: false,
      category: 'drift_combo',
      value: 16400,
      district: 'Pokhara Lakeside & Phewa',
      vehicleTune: 'drift',
      timeOfDay: 'daylight',
      weather: 'rain',
      timestamp: '2026-09-28',
    },
    {
      id: 'seed-drift-2',
      driverName: 'SherpaDrift_8848',
      isPlayer: false,
      category: 'drift_combo',
      value: 11850,
      district: 'Kathmandu Durbar & Thamel',
      vehicleTune: 'drift',
      timeOfDay: 'midnight',
      weather: 'clear',
      timestamp: '2026-09-27',
    },
    {
      id: 'seed-drift-3',
      driverName: 'KathmanduGT',
      isPlayer: false,
      category: 'drift_combo',
      value: 8400,
      district: 'Birgunj Dry Port & Freight',
      vehicleTune: 'hyper',
      timeOfDay: 'daylight',
      weather: 'clear',
      timestamp: '2026-09-26',
    },
    {
      id: 'seed-drift-4',
      driverName: 'PokharaValkyrie',
      isPlayer: false,
      category: 'drift_combo',
      value: 5200,
      district: 'Nagarkot Ridge & Viewpoint',
      vehicleTune: 'drift',
      timeOfDay: 'midnight',
      weather: 'fog',
      timestamp: '2026-09-25',
    },

    // Total Score Standings
    {
      id: 'seed-score-1',
      driverName: 'Utsav Rijal [DEV]',
      isPlayer: false,
      category: 'total_score',
      value: 68500,
      district: 'Kathmandu Durbar & Thamel',
      vehicleTune: 'hyper',
      timeOfDay: 'daylight',
      weather: 'clear',
      timestamp: '2026-09-28',
    },
    {
      id: 'seed-score-2',
      driverName: 'EverestPhantom',
      isPlayer: false,
      category: 'total_score',
      value: 44200,
      district: 'Prithvi Highway Drag Strip',
      vehicleTune: 'hyper',
      timeOfDay: 'daylight',
      weather: 'clear',
      timestamp: '2026-09-27',
    },
    {
      id: 'seed-score-3',
      driverName: 'SherpaDrift_8848',
      isPlayer: false,
      category: 'total_score',
      value: 31900,
      district: 'Pokhara Lakeside & Phewa',
      vehicleTune: 'drift',
      timeOfDay: 'midnight',
      weather: 'rain',
      timestamp: '2026-09-26',
    },
    {
      id: 'seed-score-4',
      driverName: 'MustangRunner',
      isPlayer: false,
      category: 'total_score',
      value: 19400,
      district: 'Birgunj Dry Port & Freight',
      vehicleTune: 'offroad',
      timeOfDay: 'daylight',
      weather: 'clear',
      timestamp: '2026-09-24',
    },

    // Circuit Lap Time Standings (lower is faster)
    {
      id: 'seed-lap-1',
      driverName: 'Utsav Rijal [DEV]',
      isPlayer: false,
      category: 'lap_time',
      value: 41.45,
      district: 'Kathmandu Durbar & Thamel',
      vehicleTune: 'hyper',
      timeOfDay: 'daylight',
      weather: 'clear',
      timestamp: '2026-09-28',
    },
    {
      id: 'seed-lap-2',
      driverName: 'EverestPhantom',
      isPlayer: false,
      category: 'lap_time',
      value: 44.82,
      district: 'Pokhara Lakeside & Phewa',
      vehicleTune: 'hyper',
      timeOfDay: 'daylight',
      weather: 'clear',
      timestamp: '2026-09-27',
    },
    {
      id: 'seed-lap-3',
      driverName: 'KathmanduGT',
      isPlayer: false,
      category: 'lap_time',
      value: 48.19,
      district: 'Prithvi Highway Drag Strip',
      vehicleTune: 'drift',
      timeOfDay: 'midnight',
      weather: 'rain',
      timestamp: '2026-09-26',
    },
    {
      id: 'seed-lap-4',
      driverName: 'PokharaValkyrie',
      isPlayer: false,
      category: 'lap_time',
      value: 53.6,
      district: 'Nagarkot Ridge & Viewpoint',
      vehicleTune: 'offroad',
      timeOfDay: 'daylight',
      weather: 'fog',
      timestamp: '2026-09-25',
    },

    // Speed Trap Standings
    {
      id: 'seed-speed-1',
      driverName: 'Utsav Rijal [DEV]',
      isPlayer: false,
      category: 'speed_trap',
      value: 342,
      district: 'Prithvi Highway Drag Strip',
      vehicleTune: 'hyper',
      timeOfDay: 'daylight',
      weather: 'clear',
      timestamp: '2026-09-28',
    },
    {
      id: 'seed-speed-2',
      driverName: 'EverestPhantom',
      isPlayer: false,
      category: 'speed_trap',
      value: 318,
      district: 'Kathmandu Durbar & Thamel',
      vehicleTune: 'hyper',
      timeOfDay: 'daylight',
      weather: 'clear',
      timestamp: '2026-09-27',
    },
    {
      id: 'seed-speed-3',
      driverName: 'SherpaDrift_8848',
      isPlayer: false,
      category: 'speed_trap',
      value: 289,
      district: 'Pokhara Lakeside & Phewa',
      vehicleTune: 'drift',
      timeOfDay: 'midnight',
      weather: 'rain',
      timestamp: '2026-09-26',
    },

    // Airtime Jump Standings
    {
      id: 'seed-air-1',
      driverName: 'Utsav Rijal [DEV]',
      isPlayer: false,
      category: 'airtime',
      value: 3.45,
      district: 'Birgunj Dry Port & Freight',
      vehicleTune: 'hyper',
      timeOfDay: 'daylight',
      weather: 'clear',
      timestamp: '2026-09-28',
    },
    {
      id: 'seed-air-2',
      driverName: 'MustangRunner',
      isPlayer: false,
      category: 'airtime',
      value: 2.85,
      district: 'Nagarkot Ridge & Viewpoint',
      vehicleTune: 'offroad',
      timeOfDay: 'daylight',
      weather: 'clear',
      timestamp: '2026-09-27',
    },
    {
      id: 'seed-air-3',
      driverName: 'KathmanduGT',
      isPlayer: false,
      category: 'airtime',
      value: 2.15,
      district: 'Pokhara Lakeside & Phewa',
      vehicleTune: 'drift',
      timeOfDay: 'midnight',
      weather: 'clear',
      timestamp: '2026-09-25',
    },
  ];
}

function createInitialDistrictRecords(): Record<string, DistrictRecord> {
  return {
    'Kathmandu Durbar & Thamel': {
      district: 'Kathmandu Durbar & Thamel',
      bestScore: 68500,
      bestDriftCombo: 11850,
      topSpeedKmh: 318,
      fastestLapSec: 41.45,
      holderName: 'Utsav Rijal [DEV]',
      isPlayerHolder: false,
      updatedAt: '2026-09-28',
    },
    'Pokhara Lakeside & Phewa': {
      district: 'Pokhara Lakeside & Phewa',
      bestScore: 31900,
      bestDriftCombo: 16400,
      topSpeedKmh: 296,
      fastestLapSec: 46.82,
      holderName: 'Utsav Rijal [DEV]',
      isPlayerHolder: false,
      updatedAt: '2026-09-28',
    },
    'Birgunj Dry Port & Freight': {
      district: 'Birgunj Dry Port & Freight',
      bestScore: 26500,
      bestDriftCombo: 9400,
      topSpeedKmh: 278,
      fastestLapSec: 51.2,
      holderName: 'KathmanduGT',
      isPlayerHolder: false,
      updatedAt: '2026-09-27',
    },
    'Nagarkot Ridge & Viewpoint': {
      district: 'Nagarkot Ridge & Viewpoint',
      bestScore: 24100,
      bestDriftCombo: 8200,
      topSpeedKmh: 290,
      fastestLapSec: 49.6,
      holderName: 'PokharaValkyrie',
      isPlayerHolder: false,
      updatedAt: '2026-09-26',
    },
    'Prithvi Highway Drag Strip': {
      district: 'Prithvi Highway Drag Strip',
      bestScore: 44200,
      bestDriftCombo: 10500,
      topSpeedKmh: 342,
      fastestLapSec: 44.1,
      holderName: 'EverestPhantom',
      isPlayerHolder: false,
      updatedAt: '2026-09-27',
    },
  };
}

export function createDefaultLeaderboardState(callsign = 'PLAYER_01'): LeaderboardState {
  return {
    driverCallsign: callsign,
    entries: createInitialSeedEntries(),
    districtRecords: createInitialDistrictRecords(),
    personalBests: {
      totalScore: 0,
      bestDriftCombo: 0,
      fastestLapSec: null,
      topSpeedKmh: 0,
      longestAirtimeSec: 0,
    },
    dailyLapHistory: createInitialDailyLapHistory(null),
    sessionUpdatedCategories: {},
  };
}

export function loadLeaderboardState(): LeaderboardState {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return createDefaultLeaderboardState();
  }

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as LeaderboardState;
      if (parsed && Array.isArray(parsed.entries) && parsed.personalBests && parsed.districtRecords) {
        return {
          ...parsed,
          entries: parsed.entries.map((e) => ({ ...e, isSessionNew: false })),
          districtRecords: Object.fromEntries(
            Object.entries(parsed.districtRecords).map(([k, r]) => [k, { ...r, isSessionNew: false }])
          ),
          dailyLapHistory: normalizeDailyLapHistory(
            parsed.dailyLapHistory,
            parsed.personalBests.fastestLapSec
          ),
          sessionUpdatedCategories: {},
        };
      }
    }

    // Check legacy high score if initializing for the first time
    const defaults = createDefaultLeaderboardState();
    const legacyHigh = localStorage.getItem(LEGACY_HIGH_SCORE_KEY);
    if (legacyHigh) {
      const parsedScore = parseInt(legacyHigh, 10);
      if (Number.isFinite(parsedScore) && parsedScore > 18500) {
        defaults.personalBests.totalScore = parsedScore;
      }
    }
    return defaults;
  } catch {
    return createDefaultLeaderboardState();
  }
}

export function saveLeaderboardState(state: LeaderboardState): void {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (state.personalBests.totalScore > 0) {
      localStorage.setItem(LEGACY_HIGH_SCORE_KEY, Math.round(state.personalBests.totalScore).toString());
    }
  } catch {
    // Ignore storage quota errors
  }
}

export function sortCategoryEntries(
  entries: LeaderboardEntry[],
  category: LeaderboardCategory
): LeaderboardEntry[] {
  const filtered = entries.filter((e) => e.category === category);
  return filtered.sort((a, b) => {
    if (category === 'lap_time') {
      return a.value - b.value; // Lower lap time is faster
    }
    return b.value - a.value; // Higher score/speed/airtime is better
  });
}

export function updateDriverCallsign(
  state: LeaderboardState,
  rawName: string
): LeaderboardState {
  const sanitized = rawName.trim().slice(0, 18) || 'PLAYER_01';
  const nextState: LeaderboardState = {
    ...state,
    driverCallsign: sanitized,
    entries: state.entries.map((entry) =>
      entry.isPlayer ? { ...entry, driverName: sanitized } : entry
    ),
    districtRecords: Object.fromEntries(
      Object.entries(state.districtRecords).map(([key, rec]) => [
        key,
        rec.isPlayerHolder ? { ...rec, holderName: sanitized } : rec,
      ])
    ),
  };
  saveLeaderboardState(nextState);
  return nextState;
}

export function resetLeaderboardToDefaults(keepCallsign?: string): LeaderboardState {
  const fresh = createDefaultLeaderboardState(keepCallsign || 'PLAYER_01');
  saveLeaderboardState(fresh);
  return fresh;
}

export function recordMetricEvent(
  state: LeaderboardState,
  params: {
    category: LeaderboardCategory;
    value: number;
    district: string;
    vehicleTune: VehicleTune;
    timeOfDay: TimeOfDay;
    weather: WeatherType;
  }
): {
  nextState: LeaderboardState;
  isNewPersonalBest: boolean;
  newRank: number | null;
  alertTitle?: string;
  alertSubtitle?: string;
  recordEvent?: RecentRecordEvent;
} {
  const { category, value, district, vehicleTune, timeOfDay, weather } = params;
  if (!Number.isFinite(value) || value <= 0) {
    return { nextState: state, isNewPersonalBest: false, newRank: null };
  }

  const pb = { ...state.personalBests };
  let isNewPersonalBest = false;
  let deltaText = 'FIRST RECORD';

  if (category === 'drift_combo') {
    const rounded = Math.round(value);
    if (rounded > pb.bestDriftCombo) {
      if (pb.bestDriftCombo > 0) {
        deltaText = `+${(rounded - pb.bestDriftCombo).toLocaleString()} PTS`;
      }
      pb.bestDriftCombo = rounded;
      isNewPersonalBest = true;
    }
  } else if (category === 'total_score') {
    const rounded = Math.round(value);
    if (rounded > pb.totalScore) {
      if (pb.totalScore > 0) {
        deltaText = `+${(rounded - pb.totalScore).toLocaleString()} PTS`;
      }
      pb.totalScore = rounded;
      isNewPersonalBest = true;
    }
  } else if (category === 'lap_time') {
    const roundedLap = parseFloat(value.toFixed(2));
    if (pb.fastestLapSec === null || roundedLap < pb.fastestLapSec) {
      if (pb.fastestLapSec !== null) {
        deltaText = `-${(pb.fastestLapSec - roundedLap).toFixed(2)}s`;
      }
      pb.fastestLapSec = roundedLap;
      isNewPersonalBest = true;
    }
  } else if (category === 'speed_trap') {
    const roundedSpeed = Math.round(value);
    if (roundedSpeed > pb.topSpeedKmh) {
      if (pb.topSpeedKmh > 0) {
        deltaText = `+${roundedSpeed - pb.topSpeedKmh} KM/H`;
      }
      pb.topSpeedKmh = roundedSpeed;
      isNewPersonalBest = true;
    }
  } else if (category === 'airtime') {
    const roundedAir = parseFloat(value.toFixed(2));
    if (roundedAir > pb.longestAirtimeSec) {
      if (pb.longestAirtimeSec > 0) {
        deltaText = `+${(roundedAir - pb.longestAirtimeSec).toFixed(2)}s`;
      }
      pb.longestAirtimeSec = roundedAir;
      isNewPersonalBest = true;
    }
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  // Clear previous isSessionNew flags in the same category so the newest record glows brightest
  let updatedEntries = state.entries.map((e) =>
    e.category === category ? { ...e, isSessionNew: false } : e
  );

  // For total_score, update the player's top career score entry rather than flooding with incremental ticks
  if (category === 'total_score') {
    const existingPlayerIdx = updatedEntries.findIndex(
      (e) => e.category === 'total_score' && e.isPlayer
    );
    if (existingPlayerIdx >= 0) {
      if (value > updatedEntries[existingPlayerIdx].value) {
        updatedEntries[existingPlayerIdx] = {
          ...updatedEntries[existingPlayerIdx],
          value: Math.round(value),
          district,
          vehicleTune,
          timeOfDay,
          weather,
          timestamp: todayIso,
          isSessionNew: true,
          deltaText: isNewPersonalBest ? deltaText : undefined,
        };
      }
    } else {
      updatedEntries.push({
        id: `player-score-${Date.now()}`,
        driverName: state.driverCallsign,
        isPlayer: true,
        category: 'total_score',
        value: Math.round(value),
        district,
        vehicleTune,
        timeOfDay,
        weather,
        timestamp: todayIso,
        isSessionNew: true,
        deltaText: isNewPersonalBest ? deltaText : undefined,
      });
    }
  } else {
    const newEntry: LeaderboardEntry = {
      id: `player-${category}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      driverName: state.driverCallsign,
      isPlayer: true,
      category,
      value:
        category === 'lap_time' || category === 'airtime'
          ? parseFloat(value.toFixed(2))
          : Math.round(value),
      district,
      vehicleTune,
      timeOfDay,
      weather,
      timestamp: todayIso,
      isSessionNew: true,
      deltaText: isNewPersonalBest ? deltaText : undefined,
    };
    updatedEntries.push(newEntry);
  }

  // Keep top 12 entries per category
  const categories: LeaderboardCategory[] = [
    'drift_combo',
    'total_score',
    'lap_time',
    'speed_trap',
    'airtime',
  ];
  const prunedEntries: LeaderboardEntry[] = [];
  let newRank: number | null = null;

  for (const cat of categories) {
    const sorted = sortCategoryEntries(updatedEntries, cat).slice(0, 12);
    if (cat === category) {
      const idx = sorted.findIndex(
        (e) =>
          e.isPlayer &&
          Math.abs(e.value - value) < 0.05 &&
          e.isSessionNew
      );
      if (idx !== -1) {
        newRank = idx + 1;
      }
    }
    prunedEntries.push(...sorted);
  }

  // Update 7-Day Daily Lap History when a circuit lap is completed
  let dailyLapHistory = normalizeDailyLapHistory(state.dailyLapHistory, pb.fastestLapSec);
  if (category === 'lap_time') {
    const roundedLap = parseFloat(value.toFixed(2));
    dailyLapHistory = dailyLapHistory.map((day, idx) => {
      const isToday = idx === dailyLapHistory.length - 1 || day.dateKey === todayIso;
      if (!isToday) return day;
      const isFasterToday = roundedLap < day.bestLapSec || !day.isPlayerRecorded;
      return {
        ...day,
        bestLapSec: isFasterToday ? roundedLap : day.bestLapSec,
        lapsCompleted: day.lapsCompleted + 1,
        vehicleTune: isFasterToday ? vehicleTune : day.vehicleTune,
        weather: isFasterToday ? weather : day.weather,
        isPlayerRecorded: true,
        isSessionNew: isFasterToday,
      };
    });
  }

  // Update District Record if applicable
  const districtRecords = { ...state.districtRecords };
  const currentDistrictRec = districtRecords[district] || {
    district,
    bestScore: 15000,
    bestDriftCombo: 3500,
    topSpeedKmh: 240,
    fastestLapSec: null,
    holderName: state.driverCallsign,
    isPlayerHolder: true,
    updatedAt: todayIso,
    isSessionNew: false,
  };

  let districtUpdated = false;
  const nextDistrictRec = { ...currentDistrictRec };

  if (category === 'total_score' && value > nextDistrictRec.bestScore) {
    nextDistrictRec.bestScore = Math.round(value);
    nextDistrictRec.holderName = state.driverCallsign;
    nextDistrictRec.isPlayerHolder = true;
    nextDistrictRec.updatedAt = todayIso;
    nextDistrictRec.isSessionNew = true;
    districtUpdated = true;
  }
  if (category === 'drift_combo' && value > nextDistrictRec.bestDriftCombo) {
    nextDistrictRec.bestDriftCombo = Math.round(value);
    nextDistrictRec.holderName = state.driverCallsign;
    nextDistrictRec.isPlayerHolder = true;
    nextDistrictRec.updatedAt = todayIso;
    nextDistrictRec.isSessionNew = true;
    districtUpdated = true;
  }
  if (category === 'speed_trap' && value > nextDistrictRec.topSpeedKmh) {
    nextDistrictRec.topSpeedKmh = Math.round(value);
    nextDistrictRec.holderName = state.driverCallsign;
    nextDistrictRec.isPlayerHolder = true;
    nextDistrictRec.updatedAt = todayIso;
    nextDistrictRec.isSessionNew = true;
    districtUpdated = true;
  }
  if (
    category === 'lap_time' &&
    (nextDistrictRec.fastestLapSec === null || value < nextDistrictRec.fastestLapSec)
  ) {
    nextDistrictRec.fastestLapSec = parseFloat(value.toFixed(2));
    nextDistrictRec.holderName = state.driverCallsign;
    nextDistrictRec.isPlayerHolder = true;
    nextDistrictRec.updatedAt = todayIso;
    nextDistrictRec.isSessionNew = true;
    districtUpdated = true;
  }

  if (districtUpdated) {
    districtRecords[district] = nextDistrictRec;
  }

  const sessionUpdatedCategories: Partial<Record<LeaderboardCategory, boolean>> = {
    ...(state.sessionUpdatedCategories || {}),
    ...(isNewPersonalBest || newRank !== null ? { [category]: true } : {}),
  };

  const nextState: LeaderboardState = {
    ...state,
    entries: prunedEntries,
    districtRecords,
    personalBests: pb,
    dailyLapHistory,
    sessionUpdatedCategories,
  };

  saveLeaderboardState(nextState);

  const categoryLabels: Record<LeaderboardCategory, string> = {
    drift_combo: 'DRIFT COMBO RECORD',
    total_score: 'CAREER HIGH SCORE',
    lap_time: 'FASTEST CIRCUIT LAP',
    speed_trap: 'SPEED TRAP RECORD',
    airtime: 'AIRTIME STUNT RECORD',
  };

  const formattedVal = formatMetricValue(category, value);
  const rankBadge = newRank ? `Rank #${newRank.toString().padStart(2, '0')}` : 'Personal Best';

  const recordEvent: RecentRecordEvent | undefined =
    isNewPersonalBest || (newRank !== null && newRank <= 5)
      ? {
          id: `${category}-${Date.now()}`,
          category,
          categoryLabel: categoryLabels[category],
          formattedValue: formattedVal,
          deltaText,
          rank: newRank,
          district,
          timestampMs: Date.now(),
        }
      : undefined;

  return {
    nextState,
    isNewPersonalBest,
    newRank,
    alertTitle: isNewPersonalBest ? `NEW ${categoryLabels[category]}!` : undefined,
    alertSubtitle: isNewPersonalBest
      ? `${formattedVal} · ${rankBadge} · ${district}`
      : undefined,
    recordEvent,
  };
}
