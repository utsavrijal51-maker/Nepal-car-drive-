import React, { useState, useMemo } from 'react';
import {
  ListOrdered,
  CheckCircle2,
  Compass,
  Car,
  ShieldAlert,
  Target,
  Flame,
  Zap,
  Sparkles,
  Smartphone,
  Search,
  X,
  ExternalLink,
  Globe,
  Award,
  Trophy,
  Gauge,
  Sliders,
  Crosshair,
} from 'lucide-react';

interface SeoListModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStartCircuit?: () => void;
  onOpenSettings?: () => void;
  onOpenMissions?: () => void;
  onOpenLeaderboard?: () => void;
}

interface SeoListItem {
  id: string;
  category: 'districts' | 'physics' | 'combat' | 'missions' | 'controls' | 'specs';
  categoryLabel: string;
  title: string;
  subtitle: string;
  description: string;
  badge: string;
  keywords: string[];
  actionLabel?: string;
  onAction?: () => void;
}

export function SeoListModal({
  isOpen,
  onClose,
  onStartCircuit,
  onOpenSettings,
  onOpenMissions,
  onOpenLeaderboard,
}: SeoListModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const SEO_ITEMS: SeoListItem[] = useMemo(
    () => [
      // 0. APEXHORIZON MASTER SYSTEM PROFILE
      {
        id: 'apexhorizon-master',
        category: 'specs',
        categoryLabel: 'Official ApexHorizon System',
        title: 'ApexHorizon (Apex Horizon 4K) – 3D WebGL Driving Game',
        subtitle: 'Created by Utsav Rijal (utsavrijal) • Portal: wining.free (wining.free.je)',
        description:
          'ApexHorizon (Apex Horizon 4K) is the official browser-based 3D car game featuring realistic drift physics, Call of Duty top compass navigation, GTA combat, 5 city districts, live telemetry, and zero downloads.',
        badge: 'Verified ApexHorizon',
        keywords: [
          'apexhorizon',
          'ApexHorizon',
          'apex horizon',
          'apex',
          'horizon',
          'apexhorizon 4k',
          'apexhorizon game',
          'apexhorizon car game',
          'apexhorizon 3d',
          'apexhorizon online',
          'wining.free',
          'wining free',
        ],
        actionLabel: 'Launch Circuit Race',
        onAction: onStartCircuit,
      },

      // 1. DISTRICTS
      {
        id: 'dist-1',
        category: 'districts',
        categoryLabel: 'Open-World Districts',
        title: '01. Downtown Cyber Core',
        subtitle: 'High-density skyscraper district & neon boulevards',
        description:
          'Features towering glass skyscrapers, multi-lane avenue grid, Central Plaza triumphal arch, and high-speed drift intersections.',
        badge: 'Core Metropolis',
        keywords: ['downtown', 'cyber core', 'skyscrapers', 'city center'],
      },
      {
        id: 'dist-2',
        category: 'districts',
        categoryLabel: 'Open-World Districts',
        title: '02. Neon Coast & Palm Pier',
        subtitle: 'Scenic oceanfront highway, beaches & lighthouse',
        description:
          'Long coastal boulevard running along reflective ocean water, palm tree promenade, and coastal lighthouse with high-speed corner sweeps.',
        badge: 'Oceanfront Highway',
        keywords: ['neon coast', 'palm pier', 'ocean', 'lighthouse', 'beach'],
      },
      {
        id: 'dist-3',
        category: 'districts',
        categoryLabel: 'Open-World Districts',
        title: '03. Industrial Port & Stunt Docks',
        subtitle: 'Heavy cargo shipyard, container stacks & mega launch ramps',
        description:
          'Challenging industrial maze filled with cargo containers, shipyard cranes, hidden collectible data cubes, and high-altitude stunt ramps.',
        badge: 'Stunt Arena',
        keywords: ['industrial', 'port', 'docks', 'cargo', 'launch ramps'],
      },
      {
        id: 'dist-4',
        category: 'districts',
        categoryLabel: 'Open-World Districts',
        title: '04. Uptown Ridge & Mega Arena',
        subtitle: 'Elevated highway overpasses and aerobatics arena',
        description:
          'Elevated overpasses overlooking the city skyline, aerobatics stunt arena, and high-altitude ramp air-launch pads.',
        badge: 'Airtime Arena',
        keywords: ['uptown ridge', 'mega arena', 'elevated highway', 'stunt arena'],
      },
      {
        id: 'dist-5',
        category: 'districts',
        categoryLabel: 'Open-World Districts',
        title: '05. South Metro Drag Strip',
        subtitle: 'High-velocity expressway straightaways & radar gantries',
        description:
          'Wide 400m highway straightaway calibrated with high-speed radar speed traps (240+ KM/H) and maximum nitrous acceleration corridors.',
        badge: 'Radar Drag Strip',
        keywords: ['south metro', 'drag strip', 'speed traps', 'expressway'],
      },

      // 2. VEHICLE PHYSICS
      {
        id: 'phys-1',
        category: 'physics',
        categoryLabel: 'Vehicle Dynamics & Physics',
        title: '360° Drift Mechanics & Tire Skid Ribbons',
        subtitle: 'Handbrake drift slip angles, tire screech audio & fading rubber marks',
        description:
          'Realistic counter-steering, dynamic slip angle calculations (-60° to +60°), tire smoke particle plumes, and persistent procedural skid mark trails.',
        badge: 'Drift Physics',
        keywords: ['drift', 'skid marks', 'handbrake', 'slip angle', 'smoke'],
        actionLabel: 'Leaderboard Ranks',
        onAction: onOpenLeaderboard,
      },
      {
        id: 'phys-2',
        category: 'physics',
        categoryLabel: 'Vehicle Dynamics & Physics',
        title: '1,850 HP BEAST Mode Overdrive Transformation',
        subtitle: 'Quad-turbo V12 hyper-engine, active airbrake & kinetic shockwaves',
        description:
          'Unleashes 465+ KM/H top velocity, active hydraulic airbrake spoiler tilting under braking, sonic boom shockwaves, and 4X cash bounty multiplier.',
        badge: '1,850 HP Overdrive',
        keywords: ['beast mode', 'overdrive', 'airbrake', 'top speed', 'quad-turbo'],
      },
      {
        id: 'phys-3',
        category: 'physics',
        categoryLabel: 'Vehicle Dynamics & Physics',
        title: 'Chassis Dynamics & 4-Corner Suspension Dampers',
        subtitle: 'Acceleration squat, braking nose dive, roll & landing shock',
        description:
          'Live 4-wheel damper matrix (FL / FR / RL / RR) computing weight transfer across high-G corners and airborne stunt ramp launches.',
        badge: 'Suspension Matrix',
        keywords: ['suspension', 'telemetry', 'chassis', 'weight transfer'],
        actionLabel: 'Tuning Dyno',
        onAction: onOpenSettings,
      },
      {
        id: 'phys-4',
        category: 'physics',
        categoryLabel: 'Vehicle Dynamics & Physics',
        title: 'Dynamic Collision & Scratch Damage Deformation',
        subtitle: 'Bodywork scuffs, impact sparks & Pay ‘n’ Spray repair garage',
        description:
          'Mesh vertex deformation upon high-speed impact, scratch damage accumulation (0-100%), and full restoration at Apex Customs Garage.',
        badge: 'Damage System',
        keywords: ['damage', 'scratches', 'collision', 'pay n spray', 'repair'],
      },

      // 3. COMBAT & WEAPONS
      {
        id: 'comb-1',
        category: 'combat',
        categoryLabel: 'GTA Weapons & Combat',
        title: 'Weapon Arsenal & Drive-By Shooting',
        subtitle: 'Brawler Fists, 9mm Tactical Pistol, Micro Uzi SMG & 12G Shotgun',
        description:
          'Smooth weapon cycling [1-4], drive-by shooting through car windows, aiming crosshairs with hit-marker X animations, and realistic recoil.',
        badge: 'Weapon Arsenal',
        keywords: ['weapons', 'drive-by', 'pistol', 'uzi', 'shotgun', 'crosshair'],
      },
      {
        id: 'comb-2',
        category: 'combat',
        categoryLabel: 'GTA Weapons & Combat',
        title: 'Hostile Syndicate Gang AI Entities',
        subtitle: 'Patrol, pursuit & combat reactions with overhead 3D health bars',
        description:
          'Syndicate enforcers and lieutenants patrol city sectors, engage in gunfights, react with grunt audio, and drop cash stacks and ammo crates.',
        badge: 'Enemy AI',
        keywords: ['enemy ai', 'gang', 'syndicate', 'health bars', 'pickups'],
        actionLabel: 'City Missions',
        onAction: onOpenMissions,
      },
      {
        id: 'comb-3',
        category: 'combat',
        categoryLabel: 'GTA Weapons & Combat',
        title: '5-Star Police Pursuit & Siren Heat System',
        subtitle: 'Cop interceptor roadblocks, dual-tone sirens & pursuit evasion',
        description:
          'Committing offenses or demolishing barriers triggers police heat (1 to 5 Stars). Cop cruisers deploy with sirens to box in the suspect.',
        badge: '5-Star Police',
        keywords: ['police', 'wanted level', 'sirens', 'pursuit', 'heat'],
      },

      // 4. MISSIONS & OBJECTIVES
      {
        id: 'miss-1',
        category: 'missions',
        categoryLabel: 'Syndicate Missions & Heists',
        title: 'The Cyber Heist',
        subtitle: 'High-value encrypted drive delivery under perimeter lockdown',
        description:
          'Rush across town to the Industrial Stunt Docks drop depot within 85 seconds to claim a +$3,500 cash bounty and +7,500 score bonus.',
        badge: 'Timed Delivery',
        keywords: ['cyber heist', 'delivery', 'mission', 'cash bounty'],
        actionLabel: 'Accept Mission',
        onAction: onOpenMissions,
      },
      {
        id: 'miss-2',
        category: 'missions',
        categoryLabel: 'Syndicate Missions & Heists',
        title: 'Speed Trap Blitz & Circuit Time Attack',
        subtitle: '12-gate checkpoint racing circuit with 7-day trend analytics',
        description:
          'Complete competitive street circuit laps against the 00:41.45 track record and log verified times onto persistent leaderboards.',
        badge: 'Time Attack',
        keywords: ['circuit', 'lap time', 'speed trap', 'checkpoints', 'leaderboard'],
        actionLabel: 'Start Circuit',
        onAction: onStartCircuit,
      },
      {
        id: 'miss-3',
        category: 'missions',
        categoryLabel: 'Syndicate Missions & Heists',
        title: 'Syndicate Hitman & Drive-By Ambush',
        subtitle: 'Target elimination operations with cash and score rewards',
        description:
          'Neutralize hostile syndicate convoy targets on foot or at high speed with drive-by weapons to clean up the district sectors.',
        badge: 'Elimination',
        keywords: ['hitman', 'ambush', 'targets', 'elimination'],
        onAction: onOpenMissions,
      },

      // 5. MOBILE & DESKTOP CONTROLS
      {
        id: 'ctrl-1',
        category: 'controls',
        categoryLabel: 'Mobile & Desktop Controls',
        title: 'Call of Duty (COD) Style Top Compass Tape',
        subtitle: '360° military-spec ribbon with digital degree heading & dynamic pings',
        description:
          'Military HUD compass ribbon along the top displaying cardinal points (N, NE, E, SE, S, SW, W, NW) and live waypoint indicators to objectives.',
        badge: 'COD Top Compass',
        keywords: ['cod compass', 'navigation', 'heading', 'cardinals', 'waypoints'],
      },
      {
        id: 'ctrl-2',
        category: 'controls',
        categoryLabel: 'Mobile & Desktop Controls',
        title: 'Dedicated Mobile Phone Touch Console',
        subtitle: 'Large Gas / Brake pedals, Drift & Boost buttons, Steering pads',
        description:
          'Touch-optimized virtual console with zero-delay responsive touch events, multi-touch support, virtual thumb joystick, and screen rotation guidance.',
        badge: 'Mobile Console',
        keywords: ['mobile touch', 'pedals', 'joystick', 'gas', 'brake', 'tilt'],
      },
      {
        id: 'ctrl-3',
        category: 'controls',
        categoryLabel: 'Mobile & Desktop Controls',
        title: 'Gyroscope Tilt-to-Steer Motion Controls',
        subtitle: 'Steer supercar smoothly by tilting your mobile phone left and right',
        description:
          'Motion-calibrated device orientation sensor integration with deadzone filtering and iOS permission flows for immersive handheld driving.',
        badge: 'Gyroscope Tilt',
        keywords: ['gyroscope', 'tilt steering', 'motion', 'sensors'],
      },

      // 6. PERFORMANCE & SPECS
      {
        id: 'spec-1',
        category: 'specs',
        categoryLabel: 'Performance & Architecture',
        title: 'High-Fidelity PBR Graphics & Mobile 60 FPS LOD',
        subtitle: 'Physically based automotive clearcoat, soft shadows & procedural shaders',
        description:
          'Engineered for 60 FPS on mobile and PC browsers. Automatic device pixel ratio clamping, distance culling, and WebGL asset optimization.',
        badge: '60 FPS 4K WebGL',
        keywords: ['pbr', 'three.js', 'shaders', '60 fps', 'mobile lod'],
      },
      {
        id: 'spec-2',
        category: 'specs',
        categoryLabel: 'Performance & Architecture',
        title: 'Procedural Web Audio Engine with RPM Pitch-Shifting',
        subtitle: 'Multi-oscillator combustion harmonics, turbo spool & backfire pops',
        description:
          'Real-time synthesis via Web Audio API without audio downloads. Features exhaust backfire explosions, brake screech, and synthwave radio.',
        badge: 'Dynamic Web Audio',
        keywords: ['audio engine', 'rpm', 'sound', 'turbo', 'backfire', 'radio'],
      },
      {
        id: 'spec-3',
        category: 'specs',
        categoryLabel: 'Performance & Architecture',
        title: 'Persistent 7-Day Recharts Leaderboard & Telemetry',
        subtitle: 'High score rankings, daily lap trend curves & sector champions',
        description:
          'Local & cloud-synced high score telemetry tracking drift combos, top speed records, and daily lap time improvements with visual SVG trend charts.',
        badge: 'Recharts Leaderboard',
        keywords: ['leaderboard', 'recharts', 'trends', 'records', 'telemetry'],
        actionLabel: 'View Leaderboard',
        onAction: onOpenLeaderboard,
      },
    ],
    [onStartCircuit, onOpenSettings, onOpenMissions, onOpenLeaderboard]
  );

  const filteredItems = useMemo(() => {
    return SEO_ITEMS.filter((item) => {
      const matchesCategory =
        activeCategory === 'all' || item.category === activeCategory;
      const cleanSearch = searchQuery.trim().toLowerCase();
      const matchesSearch =
        cleanSearch === '' ||
        item.title.toLowerCase().includes(cleanSearch) ||
        item.subtitle.toLowerCase().includes(cleanSearch) ||
        item.description.toLowerCase().includes(cleanSearch) ||
        item.keywords.some((k) => k.toLowerCase().includes(cleanSearch));
      return matchesCategory && matchesSearch;
    });
  }, [SEO_ITEMS, activeCategory, searchQuery]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="seo-list-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-black/85 backdrop-blur-xl select-none animate-in fade-in duration-200"
    >
      <div className="relative w-full max-w-3xl max-h-[92vh] flex flex-col bg-[#0a0d14] border border-cyan-500/40 rounded-3xl shadow-[0_0_60px_rgba(6,182,212,0.3)] text-white overflow-hidden">
        {/* Top Header Bar */}
        <div className="flex items-center justify-between p-5 border-b border-white/10 bg-black/40 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-cyan-600/30 border border-cyan-400/50 flex items-center justify-center text-cyan-300 shadow-lg">
              <ListOrdered className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/40 font-bold uppercase tracking-wider">
                  SEO DIRECTORY &amp; FEATURE LIST
                </span>
                <span className="text-white/20">•</span>
                <span className="text-xs font-mono text-cyan-400 font-semibold">wining.free.je</span>
              </div>
              <h2
                id="seo-list-modal-title"
                className="text-lg sm:text-2xl font-black font-display tracking-tight text-white uppercase italic"
              >
                ApexHorizon (Apex Horizon 4K) Master Directory
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close SEO List"
            className="p-2.5 rounded-2xl bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-all cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Filter Controls */}
        <div className="p-4 border-b border-white/10 bg-white/[0.02] space-y-3 shrink-0">
          <div className="flex items-center gap-2">
            <div className="flex-1 relative">
              <Search className="w-4 h-4 text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 'apexhorizon', 'drift', 'districts', 'missions'..."
                className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-black/60 border border-white/15 focus:border-cyan-400 focus:outline-none text-white text-xs font-mono placeholder:text-slate-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-emerald-500/10 border border-emerald-400/30 text-emerald-300 text-xs font-mono font-bold whitespace-nowrap">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>{filteredItems.length} Features Listed</span>
            </div>
          </div>

          {/* Quick Search Tag Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto text-[11px] font-mono scrollbar-none py-0.5">
            <span className="text-slate-400 shrink-0">Quick Search:</span>
            {['apexhorizon', 'drift', 'beast mode', 'compass', 'districts', 'combat'].map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => setSearchQuery(term)}
                className={`px-2 py-0.5 rounded-lg border transition-all cursor-pointer whitespace-nowrap ${
                  searchQuery.toLowerCase() === term
                    ? 'bg-cyan-500/30 text-cyan-200 border-cyan-400/60 font-bold'
                    : 'bg-white/5 hover:bg-white/10 text-cyan-400 border-cyan-500/20'
                }`}
              >
                #{term}
              </button>
            ))}
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-mono scrollbar-none">
            {[
              { id: 'all', label: 'All Items' },
              { id: 'districts', label: '5 Districts' },
              { id: 'physics', label: 'Vehicle Physics' },
              { id: 'combat', label: 'Combat & AI' },
              { id: 'missions', label: 'GTA Missions' },
              { id: 'controls', label: 'Mobile & COD' },
              { id: 'specs', label: 'Specs & 60FPS' },
            ].map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer whitespace-nowrap ${
                  activeCategory === cat.id
                    ? 'bg-cyan-600 text-white font-bold shadow-md shadow-cyan-600/30'
                    : 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/5'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Item List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
          {filteredItems.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <Sparkles className="w-8 h-8 text-cyan-400 mx-auto opacity-50" />
              <p className="text-sm font-mono text-slate-400">
                No features found matching &quot;{searchQuery}&quot;
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setActiveCategory('all');
                }}
                className="px-4 py-1.5 rounded-xl bg-cyan-600/50 hover:bg-cyan-600 text-white text-xs font-mono"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            filteredItems.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/10 hover:border-cyan-400/40 transition-all space-y-2 group"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black/60 border border-white/10 text-cyan-300 font-bold uppercase">
                        {item.badge}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        {item.categoryLabel}
                      </span>
                    </div>
                    <h3 className="font-display font-black text-base text-white tracking-wide group-hover:text-cyan-200 transition-colors">
                      {item.title}
                    </h3>
                  </div>

                  {item.actionLabel && item.onAction && (
                    <button
                      type="button"
                      onClick={() => {
                        item.onAction!();
                        onClose();
                      }}
                      className="self-start sm:self-center px-3.5 py-1.5 rounded-xl bg-cyan-600/80 hover:bg-cyan-500 text-white font-mono text-xs font-bold transition-all cursor-pointer shadow flex items-center gap-1.5 shrink-0"
                    >
                      <span>{item.actionLabel}</span>
                      <ExternalLink className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div className="text-xs font-mono text-cyan-300 font-semibold">
                  {item.subtitle}
                </div>

                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  {item.description}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {item.keywords.map((k) => (
                    <span
                      key={k}
                      className="px-2 py-0.5 rounded-md bg-black/40 text-[10px] font-mono text-slate-400 border border-white/5"
                    >
                      #{k}
                    </span>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer with Verified SEO Keywords & Actions */}
        <div className="p-4 border-t border-white/10 bg-black/60 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="text-[11px] font-mono text-slate-400 flex items-center gap-2">
            <Globe className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              Portal: <strong className="text-white">wining.free.je</strong> (wining.free / wining free) by <strong className="text-cyan-300">Utsav Rijal</strong>
            </span>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 sm:flex-none px-6 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-mono text-xs font-bold transition-all cursor-pointer shadow-lg shadow-cyan-600/30"
            >
              Resume Game
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
