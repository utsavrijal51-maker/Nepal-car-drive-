/**
 * Contextual Combat HUD & Mobile Action Touch Controls.
 * - While driving: stays completely out of the way of driving pedals (unless Drive-By Aim is active).
 * - While on foot: provides crisp crosshair, health/armor bars, and multi-touch Fire/Aim/Swap/Reload controls.
 */

import React from 'react';
import { Crosshair, Shield, Heart, RotateCcw, Target } from 'lucide-react';
import { WeaponId, WEAPON_REGISTRY } from '../combat/CombatSystem';

interface CombatHudOverlayProps {
  health: number;
  armor: number;
  activeWeaponId: WeaponId;
  ammoInMag: number;
  reserveAmmo: number;
  isAiming: boolean;
  hitMarkerActive: boolean;
  isHeadshot?: boolean;
  isInsideCar: boolean;
  isMobileDevice?: boolean;
  onFireTouchStart: () => void;
  onFireTouchEnd: () => void;
  onToggleAim: () => void;
  onCycleWeapon: () => void;
  onReload: () => void;
}

export function CombatHudOverlay({
  health,
  armor = 100,
  activeWeaponId = 'pistol',
  ammoInMag = 15,
  reserveAmmo = 90,
  isAiming = false,
  hitMarkerActive = false,
  isHeadshot = false,
  isInsideCar = false,
  onFireTouchStart,
  onFireTouchEnd,
  onToggleAim,
  onCycleWeapon,
  onReload,
}: CombatHudOverlayProps) {
  const currentDef = WEAPON_REGISTRY[activeWeaponId] || WEAPON_REGISTRY.pistol;
  const isMelee = currentDef.category === 'melee';
  const showCombatControls = !isInsideCar || isAiming;

  return (
    <div className="absolute inset-0 pointer-events-none select-none z-20">
      {/* 1. DYNAMIC TARGETING CROSSHAIR & HIT MARKER */}
      {(isAiming || (!isInsideCar && activeWeaponId !== 'fists')) && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex items-center justify-center">
          <div
            className={`rounded-full border border-white/30 transition-all duration-150 ${
              isAiming ? 'w-10 h-10 border-rose-400/80 bg-rose-500/10' : 'w-14 h-14'
            }`}
          />
          <div className="absolute w-2.5 h-[1.5px] bg-white/80 -left-4" />
          <div className="absolute w-2.5 h-[1.5px] bg-white/80 -right-4" />
          <div className="absolute h-2.5 w-[1.5px] bg-white/80 -top-4" />
          <div className="absolute h-2.5 w-[1.5px] bg-white/80 -bottom-4" />
          <div className="w-1.5 h-1.5 rounded-full bg-rose-400" />

          {hitMarkerActive && (
            <div className="absolute w-8 h-8 pointer-events-none flex items-center justify-center">
              <div
                className={`text-base font-black font-mono leading-none ${
                  isHeadshot ? 'text-red-500' : 'text-amber-400'
                }`}
              >
                ✕
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. WEAPON & VITALS WIDGET (Visible when On Foot, Aiming, or on wide Desktop) */}
      {showCombatControls && (
        <div className="absolute top-16 right-3 sm:right-5 pointer-events-auto flex flex-col items-end gap-1.5 z-25 pt-safe">
          <button
            type="button"
            onClick={onCycleWeapon}
            className="flex items-center gap-2 px-3 py-1.5 rounded-2xl bg-black/75 backdrop-blur-xl border border-white/15 hover:border-white/30 shadow-xl transition-all cursor-pointer active:scale-95"
            title="Switch weapon [1-4]"
          >
            <span className="text-xl">{currentDef.hudIcon}</span>
            <div className="flex flex-col items-end">
              <span className="text-[11px] font-semibold text-white leading-tight">
                {currentDef.name}
              </span>
              <div className="flex items-center gap-1 text-xs font-mono tabular-nums font-bold">
                {isMelee ? (
                  <span className="text-slate-400 text-[10px]">Melee</span>
                ) : (
                  <>
                    <span className="text-amber-300">{ammoInMag}</span>
                    <span className="text-white/30">/</span>
                    <span className="text-slate-400">{reserveAmmo}</span>
                  </>
                )}
              </div>
            </div>
          </button>

          <div className="flex items-center gap-2 px-2.5 py-1 rounded-xl bg-black/70 backdrop-blur-md border border-white/10 shadow-lg">
            <div className="flex items-center gap-1">
              <Heart className="w-3 h-3 text-emerald-400 fill-emerald-400" />
              <div className="w-12 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-emerald-400 transition-all duration-200"
                  style={{ width: `${Math.max(0, Math.min(100, health))}%` }}
                />
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Shield className="w-3 h-3 text-sky-400 fill-sky-400" />
              <div className="w-10 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-sky-400 transition-all duration-200"
                  style={{ width: `${Math.max(0, Math.min(100, armor))}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. CONTEXTUAL MOBILE COMBAT CONTROLS (Only when On Foot or Aiming — never collides with driving pedals) */}
      {showCombatControls && (
        <div
          data-hud-interactive="true"
          className="absolute bottom-24 right-3 sm:right-5 pointer-events-auto flex items-end gap-2 z-30 touch-none select-none pb-safe"
        >
          <button
            type="button"
            onClick={onCycleWeapon}
            onContextMenu={(e) => e.preventDefault()}
            className="w-11 h-11 rounded-2xl bg-black/75 backdrop-blur-xl border border-white/20 active:bg-white/20 text-white flex flex-col items-center justify-center shadow-xl active:scale-95 transition-transform cursor-pointer"
            aria-label="Swap Weapon"
          >
            <span className="text-sm">{currentDef.hudIcon}</span>
            <span className="text-[8px] font-semibold">Swap</span>
          </button>

          {!isMelee && (
            <button
              type="button"
              onClick={onReload}
              onContextMenu={(e) => e.preventDefault()}
              className="w-11 h-11 rounded-2xl bg-black/75 backdrop-blur-xl border border-white/20 active:bg-amber-600/70 text-amber-300 flex flex-col items-center justify-center shadow-xl active:scale-95 transition-transform cursor-pointer"
              aria-label="Reload"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="text-[8px] font-semibold">Reload</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleAim}
            onContextMenu={(e) => e.preventDefault()}
            className={`w-12 h-12 rounded-2xl backdrop-blur-xl border flex flex-col items-center justify-center shadow-xl active:scale-95 transition-transform cursor-pointer ${
              isAiming
                ? 'bg-rose-600 border-rose-300 text-white'
                : 'bg-black/75 border-white/20 text-slate-200'
            }`}
            aria-label="Toggle Aim"
          >
            <Crosshair className="w-4 h-4" />
            <span className="text-[8px] font-semibold">Aim</span>
          </button>

          <button
            id="combat-mobile-fire-btn"
            type="button"
            onPointerDown={(e) => {
              e.stopPropagation();
              e.currentTarget.setPointerCapture(e.pointerId);
              if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(14);
              onFireTouchStart();
            }}
            onPointerUp={(e) => {
              e.stopPropagation();
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
              onFireTouchEnd();
            }}
            onPointerCancel={(e) => {
              e.stopPropagation();
              onFireTouchEnd();
            }}
            onContextMenu={(e) => e.preventDefault()}
            className="w-15 h-15 rounded-2xl bg-gradient-to-t from-red-700 via-rose-600 to-amber-500 border-2 border-amber-300/90 text-white flex flex-col items-center justify-center shadow-2xl active:scale-95 transition-transform touch-none select-none cursor-pointer"
            aria-label="Fire Weapon"
          >
            <Target className="w-6 h-6 stroke-[2.5]" />
            <span className="text-[9px] font-bold tracking-wide">
              {isMelee ? 'Hit' : 'Fire'}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
