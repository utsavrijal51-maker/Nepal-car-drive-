/**
 * Mobile Virtual Analog Thumb Joystick.
 * - In 'driving' mode: Renders a dedicated Horizontal Sideways Steering Joystick Track
 *   where the joystick button slides smoothly sideways (Left <-> Right) for precision analog steering.
 * - In 'onfoot' mode: Renders a 360-degree 2D movement thumbstick for walking inside buildings and streets.
 * Uses Pointer Capture so multi-touch thumb steering & gas pedals never drop or stick.
 */

import React, { useRef, useState, useCallback } from 'react';
import { ChevronUp, ChevronDown, ChevronLeft, ChevronRight, MoveHorizontal } from 'lucide-react';

interface VirtualJoystickProps {
  onMove: (x: number, y: number) => void;
  onEnd: () => void;
  mode?: 'driving' | 'onfoot';
  className?: string;
}

export function VirtualJoystick({
  onMove,
  onEnd,
  mode = 'driving',
  className = '',
}: VirtualJoystickProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [knobPos, setKnobPos] = useState({ x: 0, y: 0 });
  const [isActive, setIsActive] = useState(false);
  const pointerIdRef = useRef<number | null>(null);

  const isHorizontalDriving = mode === 'driving';
  const maxRadiusX = isHorizontalDriving ? 62 : 46;
  const maxRadiusY = isHorizontalDriving ? 0 : 46;

  const processPoint = useCallback(
    (clientX: number, clientY: number) => {
      const container = containerRef.current;
      if (!container) return;

      const rect = container.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      let dx = clientX - centerX;
      let dy = clientY - centerY;

      if (isHorizontalDriving) {
        // Pure sideways horizontal movement for vehicle steering
        dx = Math.max(-maxRadiusX, Math.min(maxRadiusX, dx));
        dy = 0;
        setKnobPos({ x: dx, y: 0 });
        onMove(dx / maxRadiusX, 0);
      } else {
        const distance = Math.hypot(dx, dy);
        if (distance > maxRadiusX) {
          dx = (dx / distance) * maxRadiusX;
          dy = (dy / distance) * maxRadiusY;
        }
        setKnobPos({ x: dx, y: dy });
        onMove(dx / maxRadiusX, dy / maxRadiusY);
      }
    },
    [isHorizontalDriving, maxRadiusX, maxRadiusY, onMove]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (pointerIdRef.current !== null) return;
    pointerIdRef.current = e.pointerId;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsActive(true);
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(8);
    }
    processPoint(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    processPoint(e.clientX, e.clientY);
  };

  const finishPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerIdRef.current !== e.pointerId) return;
    e.stopPropagation();
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    pointerIdRef.current = null;
    setIsActive(false);
    setKnobPos({ x: 0, y: 0 });
    onEnd();
  };

  if (isHorizontalDriving) {
    const steerPercent = Math.round((knobPos.x / maxRadiusX) * 100);
    return (
      <div
        ref={containerRef}
        id="sideways-steering-joystick"
        data-hud-interactive="true"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishPointer}
        onPointerCancel={finishPointer}
        onContextMenu={(e) => e.preventDefault()}
        aria-label="Sideways Steering Joystick"
        className={`relative w-44 sm:w-48 h-16 rounded-2xl bg-black/70 backdrop-blur-xl border-2 flex items-center justify-center pointer-events-auto touch-none select-none shadow-2xl transition-colors cursor-ew-resize ${
          isActive
            ? 'border-amber-400 bg-black/85 shadow-[0_0_25px_rgba(245,158,11,0.35)]'
            : 'border-white/25 hover:border-amber-300/60'
        } ${className}`}
      >
        {/* Horizontal Sideways Slider Track Rail */}
        <div className="absolute inset-x-4 h-2.5 rounded-full bg-white/10 border border-white/15 overflow-hidden pointer-events-none flex items-center justify-center">
          {/* Center Neutral Tick */}
          <div className="w-0.5 h-full bg-amber-400/70" />
          {/* Active Sideways Fill Bar */}
          {Math.abs(knobPos.x) > 2 && (
            <div
              className="absolute top-0 bottom-0 bg-gradient-to-r from-amber-400 to-rose-500 opacity-75"
              style={{
                left: knobPos.x < 0 ? `${50 + (knobPos.x / maxRadiusX) * 50}%` : '50%',
                width: `${Math.abs(knobPos.x / maxRadiusX) * 50}%`,
              }}
            />
          )}
        </div>

        {/* Left & Right Sideways Guides */}
        <div className="absolute left-2 flex items-center text-white/60 pointer-events-none">
          <ChevronLeft className="w-5 h-5 stroke-[2.75]" />
        </div>
        <div className="absolute right-2 flex items-center text-white/60 pointer-events-none">
          <ChevronRight className="w-5 h-5 stroke-[2.75]" />
        </div>

        {/* Top Label */}
        <div className="absolute -top-5 inset-x-0 flex items-center justify-center pointer-events-none">
          <span className="px-2 py-0.5 rounded-md bg-black/75 border border-white/15 text-[9px] font-black tracking-wider text-amber-300 uppercase">
            {isActive && Math.abs(steerPercent) > 5
              ? steerPercent < 0
                ? `◀ LEFT ${Math.abs(steerPercent)}%`
                : `RIGHT ${steerPercent}% ▶`
              : '◀ SLIDE SIDEWAYS TO STEER ▶'}
          </span>
        </div>

        {/* Sideways Sliding Joystick Knob Button */}
        <div
          className={`w-14 h-12 rounded-xl border-2 flex items-center justify-center pointer-events-none transition-transform duration-75 shadow-xl ${
            isActive
              ? 'bg-gradient-to-tr from-amber-500 via-orange-500 to-rose-500 border-white text-black scale-105 shadow-amber-500/50'
              : 'bg-gradient-to-b from-white/25 to-white/10 border-amber-300/80 text-white'
          }`}
          style={{
            transform: `translate3d(${knobPos.x}px, 0px, 0)`,
          }}
        >
          <MoveHorizontal className="w-5 h-5 stroke-[2.75]" />
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      data-hud-interactive="true"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishPointer}
      onPointerCancel={finishPointer}
      onContextMenu={(e) => e.preventDefault()}
      aria-label="Movement Thumbstick"
      className={`relative w-32 h-32 rounded-full bg-black/55 backdrop-blur-xl border-2 flex items-center justify-center pointer-events-auto touch-none select-none shadow-2xl transition-colors ${
        isActive ? 'border-rose-400/90 bg-black/70' : 'border-white/20'
      } ${className}`}
    >
      {/* Subtle Directional Guides */}
      <ChevronUp className="w-3.5 h-3.5 text-white/30 absolute top-2 pointer-events-none" />
      <ChevronDown className="w-3.5 h-3.5 text-white/30 absolute bottom-2 pointer-events-none" />
      <ChevronLeft className="w-3.5 h-3.5 text-white/45 absolute left-2 pointer-events-none" />
      <ChevronRight className="w-3.5 h-3.5 text-white/45 absolute right-2 pointer-events-none" />

      {/* Center Thumb Knob */}
      <div
        className={`w-14 h-14 rounded-full border-2 flex items-center justify-center pointer-events-none transition-transform duration-75 shadow-lg ${
          isActive
            ? 'bg-gradient-to-tr from-rose-600 to-amber-500 border-amber-200 shadow-rose-500/50'
            : 'bg-white/15 border-white/35'
        }`}
        style={{
          transform: `translate3d(${knobPos.x}px, ${knobPos.y}px, 0)`,
        }}
      >
        <div className="w-3.5 h-3.5 rounded-full bg-white/90" />
      </div>
    </div>
  );
}
