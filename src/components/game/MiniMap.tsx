import { useEffect, useRef } from 'react';
import { MAP_SIZE, HALF_MAP, CIRCUIT_CHECKPOINTS, SPEED_TRAPS, STUNT_RAMPS } from './openWorldMap';
import { HoloCollectible } from './gameTypes';

interface MiniMapProps {
  playerX: number;
  playerZ: number;
  playerHeading: number; // in radians
  cubes: HoloCollectible[];
  currentCheckpointIndex?: number;
  raceActive?: boolean;
}

export function MiniMap({
  playerX,
  playerZ,
  playerHeading,
  cubes,
  currentCheckpointIndex,
  raceActive,
}: MiniMapProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const size = canvas.width;
    ctx.clearRect(0, 0, size, size);

    // Coordinate conversion: World (-250 to 250) -> MiniMap (0 to size)
    const toMapX = (wx: number) => ((wx + HALF_MAP) / MAP_SIZE) * size;
    const toMapY = (wz: number) => ((wz + HALF_MAP) / MAP_SIZE) * size;

    // Background Map Base
    ctx.fillStyle = 'rgba(10, 14, 22, 0.85)';
    ctx.fillRect(0, 0, size, size);

    // Ocean on East
    const waterStartX = toMapX(HALF_MAP - 50);
    ctx.fillStyle = 'rgba(0, 70, 130, 0.4)';
    ctx.fillRect(waterStartX, 0, size - waterStartX, size);

    // Major Roads Grid
    ctx.strokeStyle = 'rgba(35, 48, 70, 0.8)';
    ctx.lineWidth = 3;
    [-140, -70, 0, 70, 140].forEach((coord) => {
      // Vertical roads
      ctx.beginPath();
      ctx.moveTo(toMapX(coord), 0);
      ctx.lineTo(toMapX(coord), size);
      ctx.stroke();

      // Horizontal roads
      ctx.beginPath();
      ctx.moveTo(0, toMapY(coord));
      ctx.lineTo(size, toMapY(coord));
      ctx.stroke();
    });

    // Outer Ring Highway
    ctx.strokeStyle = 'rgba(50, 70, 105, 0.9)';
    ctx.lineWidth = 4;
    const ringMin = toMapX(-200);
    const ringMax = toMapX(200);
    ctx.strokeRect(ringMin, ringMin, ringMax - ringMin, ringMax - ringMin);

    // Speed Traps (Red Radar Dots)
    SPEED_TRAPS.forEach((trap) => {
      const tx = toMapX(trap.x);
      const ty = toMapY(trap.z);
      ctx.fillStyle = '#ff0055';
      ctx.beginPath();
      ctx.arc(tx, ty, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Stunt Ramps (Cyan Triangles)
    STUNT_RAMPS.forEach((ramp) => {
      const rx = toMapX(ramp.x);
      const ry = toMapY(ramp.z);
      ctx.fillStyle = '#00f0ff';
      ctx.beginPath();
      ctx.arc(rx, ry, 3, 0, Math.PI * 2);
      ctx.fill();
    });

    // Collectibles (Purple dots)
    cubes.forEach((c) => {
      if (!c.collected) {
        const cx = toMapX(c.x);
        const cy = toMapY(c.z);
        ctx.fillStyle = '#cc00ff';
        ctx.beginPath();
        ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // Race Checkpoints
    if (raceActive) {
      CIRCUIT_CHECKPOINTS.forEach((cp, idx) => {
        const cpx = toMapX(cp.x);
        const cpy = toMapY(cp.z);
        const isCurrent = idx === currentCheckpointIndex;
        ctx.fillStyle = isCurrent ? '#00ff88' : 'rgba(0, 255, 136, 0.3)';
        ctx.beginPath();
        ctx.arc(cpx, cpy, isCurrent ? 5 : 3, 0, Math.PI * 2);
        ctx.fill();
        if (isCurrent) {
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
      });
    }

    // Player Car Marker (Glowing Arrow pointing along heading)
    const px = toMapX(playerX);
    const py = toMapY(playerZ);

    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(playerHeading);

    // Player Radar Pulse Ring
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.4)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.stroke();

    // Player Arrow Triangle
    ctx.fillStyle = '#00e5ff';
    ctx.shadowColor = '#00f0ff';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(0, -6);
    ctx.lineTo(4, 5);
    ctx.lineTo(0, 3);
    ctx.lineTo(-4, 5);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Map Border
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(0, 0, size, size);

  }, [playerX, playerZ, playerHeading, cubes, currentCheckpointIndex, raceActive]);

  return (
    <div className="relative rounded-xl overflow-hidden border border-white/15 bg-black/80 backdrop-blur-md shadow-2xl p-1.5 flex flex-col items-center">
      <div className="w-full flex items-center justify-between text-[10px] font-mono text-slate-400 px-1 pb-1">
        <span className="flex items-center gap-1 font-bold text-cyan-400">
          <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse"></span>
          GPS RADAR
        </span>
        <span className="text-slate-500">N ▲</span>
      </div>
      <canvas
        ref={canvasRef}
        width={130}
        height={130}
        className="w-[130px] h-[130px] rounded-lg block"
      />
      <div className="w-full flex items-center justify-between text-[9px] font-mono text-slate-400 px-1 pt-1 border-t border-white/10 mt-1">
        <span>X: {Math.round(playerX)}</span>
        <span>Z: {Math.round(playerZ)}</span>
      </div>
    </div>
  );
}
