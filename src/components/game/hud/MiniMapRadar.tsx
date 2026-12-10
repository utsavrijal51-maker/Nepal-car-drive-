import { useEffect, useRef, useState } from 'react';
import { Compass, ZoomIn, ZoomOut, Info, Navigation, MapPin, Layers } from 'lucide-react';
import {
  MAP_SIZE,
  HALF_MAP,
  CIRCUIT_CHECKPOINTS,
  SPEED_TRAPS,
  STUNT_RAMPS,
  DISTRICTS,
} from '../openWorldMap';
import { HoloCollectible } from '../gameTypes';
import { REPAIR_SHOP_LOCATION } from '../missionSystem';

interface MiniMapRadarProps {
  playerX: number;
  playerZ: number;
  playerHeading: number; // in radians
  cubes: HoloCollectible[];
  currentCheckpointIndex?: number;
  raceActive?: boolean;
  district?: string;
  missionTargetPos?: { x: number; z: number; name: string } | null;
  className?: string;
}

export function MiniMapRadar({
  playerX,
  playerZ,
  playerHeading,
  cubes,
  currentCheckpointIndex,
  raceActive,
  district = 'Kathmandu Durbar & Thamel',
  missionTargetPos = null,
  className = '',
}: MiniMapRadarProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [zoomMode, setZoomMode] = useState<'city' | 'tactical'>('tactical');
  const [rotationMode, setRotationMode] = useState<'heading' | 'north'>('heading');
  const [showLegend, setShowLegend] = useState(false);
  const radarAngleRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    const center = size / 2;
    // Keep radar circle strictly inside canvas
    const radarRadius = size * 0.44;

    ctx.clearRect(0, 0, size, size);

    // Advance radar phosphor sweep angle
    radarAngleRef.current = (radarAngleRef.current + 0.04) % (Math.PI * 2);

    const isTactical = zoomMode === 'tactical';
    const tacticalRange = 90; // 90m tactical radius around player

    // Coordinate conversion helper
    // If rotationMode is 'heading', we center on player and rotate the world by -playerHeading!
    const rotateWithCar = rotationMode === 'heading' && isTactical;
    const worldRot = rotateWithCar ? -playerHeading - Math.PI / 2 : 0;

    // Base coordinate transformation
    const toScreenCoord = (wx: number, wz: number) => {
      let dx: number;
      let dz: number;

      if (isTactical) {
        dx = wx - playerX;
        dz = wz - playerZ;
      } else {
        dx = wx;
        dz = wz;
      }

      if (rotateWithCar) {
        // Rotate around player
        const cos = Math.cos(worldRot);
        const sin = Math.sin(worldRot);
        const rx = dx * cos - dz * sin;
        const rz = dx * sin + dz * cos;
        dx = rx;
        dz = rz;
      }

      const scale = isTactical ? radarRadius / tacticalRange : radarRadius / HALF_MAP;
      return {
        x: center + dx * scale,
        y: center + dz * scale,
      };
    };

    // 1. Radar Circular Mask & Base Background
    ctx.save();
    ctx.beginPath();
    ctx.arc(center, center, radarRadius, 0, Math.PI * 2);
    ctx.clip();

    // Dark high-tech radar backdrop with radial depth
    const bgGrad = ctx.createRadialGradient(center, center, 10, center, center, radarRadius);
    bgGrad.addColorStop(0, '#0a101d');
    bgGrad.addColorStop(0.7, '#070b14');
    bgGrad.addColorStop(1, '#04070d');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, size, size);

    // 2. Coastal Ocean on East side (wx = 200..250)
    const oceanP1 = toScreenCoord(HALF_MAP - 55, -HALF_MAP);
    const oceanP2 = toScreenCoord(HALF_MAP + 50, HALF_MAP);
    ctx.fillStyle = 'rgba(0, 110, 210, 0.22)';
    ctx.beginPath();
    const oceanLeft = toScreenCoord(HALF_MAP - 55, 0);
    ctx.arc(center, center, radarRadius, 0, Math.PI * 2);
    ctx.fill();

    // 3. City Street Grid & Expressway Arteries
    ctx.strokeStyle = 'rgba(40, 65, 105, 0.7)';
    ctx.lineWidth = 2;
    [-140, -70, 0, 70, 140].forEach((coord) => {
      // North-South Arteries
      const p1 = toScreenCoord(coord, -HALF_MAP);
      const p2 = toScreenCoord(coord, HALF_MAP);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      // East-West Arteries
      const p3 = toScreenCoord(-HALF_MAP, coord);
      const p4 = toScreenCoord(HALF_MAP, coord);
      ctx.beginPath();
      ctx.moveTo(p3.x, p3.y);
      ctx.lineTo(p4.x, p4.y);
      ctx.stroke();
    });

    // Outer Perimeter Highway Ring
    ctx.strokeStyle = 'rgba(70, 110, 180, 0.85)';
    ctx.lineWidth = 3;
    const ringPts = [
      toScreenCoord(-200, -200),
      toScreenCoord(200, -200),
      toScreenCoord(200, 200),
      toScreenCoord(-200, 200),
    ];
    ctx.beginPath();
    ctx.moveTo(ringPts[0].x, ringPts[0].y);
    ctx.lineTo(ringPts[1].x, ringPts[1].y);
    ctx.lineTo(ringPts[2].x, ringPts[2].y);
    ctx.lineTo(ringPts[3].x, ringPts[3].y);
    ctx.closePath();
    ctx.stroke();

    // 4. Concentric Tactical Range Rings
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.12)';
    ctx.lineWidth = 1;
    [0.35, 0.7, 1.0].forEach((ratio) => {
      ctx.beginPath();
      ctx.arc(center, center, radarRadius * ratio, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Radar Crosshairs
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.12)';
    ctx.beginPath();
    ctx.moveTo(center - radarRadius, center);
    ctx.lineTo(center + radarRadius, center);
    ctx.moveTo(center, center - radarRadius);
    ctx.lineTo(center, center + radarRadius);
    ctx.stroke();

    // 5. Speed Traps (Glowing Red Radar Cam Beacons)
    SPEED_TRAPS.forEach((trap) => {
      const pt = toScreenCoord(trap.x, trap.z);
      const distFromCenter = Math.hypot(pt.x - center, pt.y - center);
      if (distFromCenter > radarRadius) return;

      // Pulse ring
      ctx.strokeStyle = 'rgba(255, 40, 85, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
      ctx.stroke();

      // Core point
      ctx.fillStyle = '#ff1744';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // 6. Stunt Ramps (Cyan Launch Wedges)
    STUNT_RAMPS.forEach((ramp) => {
      const pt = toScreenCoord(ramp.x, ramp.z);
      const distFromCenter = Math.hypot(pt.x - center, pt.y - center);
      if (distFromCenter > radarRadius) return;

      ctx.fillStyle = '#00e5ff';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    // 7. Holo-Data Cubes (Purple Diamond Blips)
    cubes.forEach((c) => {
      if (!c.collected) {
        const pt = toScreenCoord(c.x, c.z);
        const distFromCenter = Math.hypot(pt.x - center, pt.y - center);
        if (distFromCenter > radarRadius) return;

        ctx.fillStyle = '#d946ef';
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y - 3.5);
        ctx.lineTo(pt.x + 3, pt.y);
        ctx.lineTo(pt.x, pt.y + 3.5);
        ctx.lineTo(pt.x - 3, pt.y);
        ctx.closePath();
        ctx.fill();
      }
    });

    // 8. Circuit Race Checkpoints & Target Guidance Line
    if (raceActive && currentCheckpointIndex !== undefined) {
      const activeCp = CIRCUIT_CHECKPOINTS[currentCheckpointIndex];
      if (activeCp) {
        const playerPt = toScreenCoord(playerX, playerZ);
        const targetPt = toScreenCoord(activeCp.x, activeCp.z);

        ctx.strokeStyle = 'rgba(16, 185, 129, 0.8)';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(playerPt.x, playerPt.y);
        ctx.lineTo(targetPt.x, targetPt.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Checkpoint Markers
      CIRCUIT_CHECKPOINTS.forEach((cp, idx) => {
        const pt = toScreenCoord(cp.x, cp.z);
        const distFromCenter = Math.hypot(pt.x - center, pt.y - center);
        if (distFromCenter > radarRadius) return;

        const isCurrent = idx === currentCheckpointIndex;
        if (isCurrent) {
          ctx.strokeStyle = '#10b981';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 7, 0, Math.PI * 2);
          ctx.stroke();

          ctx.fillStyle = '#10b981';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = 'rgba(16, 185, 129, 0.4)';
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    }

    // 9. Radar Phosphor Sweep Beam
    const sweepAngle = radarAngleRef.current;
    const sweepGrad = ctx.createRadialGradient(center, center, 0, center, center, radarRadius);
    sweepGrad.addColorStop(0, 'rgba(0, 229, 255, 0.18)');
    sweepGrad.addColorStop(1, 'rgba(0, 229, 255, 0)');

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.arc(center, center, radarRadius, sweepAngle - 0.4, sweepAngle);
    ctx.closePath();
    ctx.fillStyle = sweepGrad;
    ctx.fill();

    // Leading Edge of Sweep
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.55)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(center, center);
    ctx.lineTo(
      center + radarRadius * Math.cos(sweepAngle),
      center + radarRadius * Math.sin(sweepAngle)
    );
    ctx.stroke();
    ctx.restore();

    // 10. Player Car Pointer & Forward Headlight Illumination Cone
    const playerPt = toScreenCoord(playerX, playerZ);
    // In rotating heading mode, the car points straight up (North relative to viewport)
    const drawHeading = rotateWithCar ? -Math.PI / 2 : playerHeading;

    ctx.save();
    ctx.translate(playerPt.x, playerPt.y);
    ctx.rotate(drawHeading);

    // Headlight Illumination Beam Cone
    const lightConeGrad = ctx.createRadialGradient(0, 0, 2, 0, -24, 24);
    lightConeGrad.addColorStop(0, 'rgba(0, 240, 255, 0.4)');
    lightConeGrad.addColorStop(1, 'rgba(0, 240, 255, 0)');
    ctx.fillStyle = lightConeGrad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-10, -24);
    ctx.lineTo(10, -24);
    ctx.closePath();
    ctx.fill();

    // Player Directional Supercar Chevron
    ctx.fillStyle = '#00f0ff';
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.moveTo(0, -9);
    ctx.lineTo(6, 7);
    ctx.lineTo(0, 4);
    ctx.lineTo(-6, 7);
    ctx.closePath();
    ctx.fill();

    // Central core dot
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 2, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();

    ctx.restore(); // End Circular Mask

    // 11. Tactical Outer Bezel & Cardinal Markers (N, E, S, W)
    ctx.save();
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.35)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(center, center, radarRadius + 2, 0, Math.PI * 2);
    ctx.stroke();

    // Outer Calibrated Compass Ticks around rim
    // If rotating with car, the compass cardinals rotate opposite to car heading
    const compassOffset = rotateWithCar ? worldRot : 0;

    for (let deg = 0; deg < 360; deg += 30) {
      const rad = (deg * Math.PI) / 180 + compassOffset;
      const r1 = radarRadius + 2;
      const r2 = radarRadius + (deg % 90 === 0 ? 8 : 5);
      ctx.strokeStyle = deg % 90 === 0 ? '#00f0ff' : 'rgba(255, 255, 255, 0.35)';
      ctx.lineWidth = deg % 90 === 0 ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(center + r1 * Math.cos(rad), center + r1 * Math.sin(rad));
      ctx.lineTo(center + r2 * Math.cos(rad), center + r2 * Math.sin(rad));
      ctx.stroke();
    }

    // Cardinal Letters: N, E, S, W
    ctx.font = 'bold 9px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const cardinals = [
      { label: 'N', deg: -90, color: '#00f0ff' },
      { label: 'E', deg: 0, color: '#94a3b8' },
      { label: 'S', deg: 90, color: '#94a3b8' },
      { label: 'W', deg: 180, color: '#94a3b8' },
    ];

    cardinals.forEach(({ label, deg, color }) => {
      const rad = (deg * Math.PI) / 180 + compassOffset;
      const letterR = radarRadius + 11;
      ctx.fillStyle = color;
      ctx.fillText(label, center + letterR * Math.cos(rad), center + letterR * Math.sin(rad));
    });

    ctx.restore();
  }, [playerX, playerZ, playerHeading, cubes, currentCheckpointIndex, raceActive, zoomMode, rotationMode]);

  return (
    <div
      className={`relative flex flex-col items-center select-none ${className}`}
      id="circular-mini-map-overlay"
    >
      {/* Sleek Circular Radar Container */}
      <div className="relative w-[160px] h-[160px] sm:w-[185px] sm:h-[185px] rounded-full p-1 bg-black/85 backdrop-blur-2xl border-2 border-cyan-500/40 shadow-[0_0_25px_rgba(0,229,255,0.25)] ring-1 ring-white/10 flex items-center justify-center overflow-visible group">
        
        {/* Radar Canvas with Tactical Bezel */}
        <canvas
          ref={canvasRef}
          width={185}
          height={185}
          className="w-full h-full block rounded-full"
        />

        {/* Floating Quick Action Controls (Zoom, Rotation Mode, Legend) */}
        <div className="absolute -top-2 right-0 flex items-center gap-1 z-30 pointer-events-auto">
          {/* Zoom Toggle */}
          <button
            type="button"
            onClick={() => setZoomMode((prev) => (prev === 'city' ? 'tactical' : 'city'))}
            className={`px-2 py-0.5 rounded-full border text-[9px] font-mono font-bold transition-all active:scale-95 shadow-lg flex items-center gap-0.5 ${
              zoomMode === 'tactical'
                ? 'bg-cyan-500/30 border-cyan-400 text-cyan-200'
                : 'bg-black/80 border-white/20 text-slate-300 hover:text-white'
            }`}
            title={zoomMode === 'city' ? 'Zoom to 90m Tactical View' : 'Zoom to Full City 500m'}
          >
            {zoomMode === 'city' ? <ZoomIn className="w-2.5 h-2.5" /> : <ZoomOut className="w-2.5 h-2.5" />}
            <span>{zoomMode === 'city' ? '500M' : '90M'}</span>
          </button>

          {/* Heading Rotation Toggle */}
          <button
            type="button"
            onClick={() => setRotationMode((prev) => (prev === 'heading' ? 'north' : 'heading'))}
            className={`p-1 rounded-full border text-[9px] font-mono transition-all active:scale-95 shadow-lg ${
              rotationMode === 'heading'
                ? 'bg-cyan-500/30 border-cyan-400 text-cyan-300'
                : 'bg-black/80 border-white/20 text-slate-400 hover:text-white'
            }`}
            title={rotationMode === 'heading' ? 'Orientation: Car Heading (Click for North Up)' : 'Orientation: North Up (Click for Car Heading)'}
          >
            <Navigation
              className={`w-3 h-3 ${rotationMode === 'heading' ? 'text-cyan-400' : 'text-slate-400'}`}
            />
          </button>

          {/* Legend Toggle */}
          <button
            type="button"
            onClick={() => setShowLegend((prev) => !prev)}
            className="p-1 rounded-full bg-black/80 hover:bg-black border border-white/20 text-slate-400 hover:text-white shadow-lg transition-all active:scale-95"
            title="Radar Legend Key"
          >
            <Info className="w-3 h-3" />
          </button>
        </div>

        {/* Legend Flyout Overlay */}
        {showLegend && (
          <div className="absolute inset-0 bg-black/95 backdrop-blur-md rounded-full border border-cyan-400/50 p-3 z-40 flex flex-col justify-center items-center text-[9px] font-mono space-y-1 animate-in fade-in zoom-in-95 duration-150 text-center">
            <div className="font-bold text-cyan-400 pb-1 border-b border-white/10 flex items-center justify-between w-full px-2">
              <span>RADAR KEY</span>
              <button
                type="button"
                onClick={() => setShowLegend(false)}
                className="text-slate-400 hover:text-white font-bold"
              >
                ✕
              </button>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_6px_#00f0ff]" />
              <span>Supercar (Heading)</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_6px_#f43f5e]" />
              <span>Speed Trap Cam</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_6px_#f59e0b]" />
              <span>Himalayan Mandala</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_6px_#10b981]" />
              <span>Circuit Gate</span>
            </div>
          </div>
        )}
      </div>

      {/* Floating GPS & District Pill under the circular radar */}
      <div className="mt-1 px-3 py-1 rounded-full bg-black/80 backdrop-blur-xl border border-white/15 text-[10px] font-mono flex items-center gap-2 shadow-xl z-20 pointer-events-auto">
        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shrink-0" />
        <span className="font-bold text-cyan-300 truncate max-w-[110px] sm:max-w-[140px] uppercase">
          {district}
        </span>
        <span className="text-white/20">•</span>
        <span className="text-slate-400 font-semibold">
          {playerX >= 0 ? `+${playerX.toFixed(0)}` : playerX.toFixed(0)},{' '}
          {playerZ >= 0 ? `+${playerZ.toFixed(0)}` : playerZ.toFixed(0)}
        </span>
      </div>
    </div>
  );
}
