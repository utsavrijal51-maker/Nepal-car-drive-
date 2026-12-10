import React from 'react';
import { X, Check, User, Car, Footprints, Swords } from 'lucide-react';
import {
  CharacterId,
  CharacterProfile,
  NEPALI_CHARACTERS,
  PlayerMode,
} from '../gameTypes';
import { soundEngine } from '../audioEngine';
import { getPoliticianPortraitDataUrl } from '../politicianPortraits';

interface CharacterSelectModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCharacterId: CharacterId;
  onSelectCharacter: (id: CharacterId) => void;
  playerMode: PlayerMode;
  onEnterOnFootMode?: () => void;
  onOpenVsRace?: () => void;
}

/**
 * High-detail shaded politician portrait preview with each leader's recognizable face, headwear, and attire.
 */
function CharacterPortrait({ profile }: { profile: CharacterProfile }) {
  const portraitUrl = getPoliticianPortraitDataUrl(profile.id, 160);
  return (
    <div
      className="w-15 h-15 rounded-2xl border-2 flex items-center justify-center shrink-0 overflow-hidden shadow-md bg-black/60"
      style={{
        borderColor: `${profile.accentColor}99`,
      }}
    >
      <img
        src={portraitUrl}
        alt={profile.name}
        width={60}
        height={60}
        className="w-full h-full object-cover"
      />
    </div>
  );
}

export function CharacterSelectModal({
  isOpen,
  onClose,
  selectedCharacterId,
  onSelectCharacter,
  playerMode,
  onEnterOnFootMode,
  onOpenVsRace,
}: CharacterSelectModalProps) {
  if (!isOpen) return null;

  const activeProfile =
    NEPALI_CHARACTERS.find((c) => c.id === selectedCharacterId) || NEPALI_CHARACTERS[0];

  const handleSelect = (id: CharacterId) => {
    try {
      soundEngine.playMenuTick(1.2);
    } catch {}
    onSelectCharacter(id);
  };

  return (
    <div
      id="character-select-overlay"
      className="fixed inset-0 z-[85] bg-black/75 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 select-none"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-xl max-h-[88dvh] flex flex-col rounded-t-3xl sm:rounded-3xl bg-[#0c1018] border-t sm:border border-white/15 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drag Handle (Mobile) */}
        <div className="w-10 h-1.5 bg-white/20 rounded-full mx-auto mt-3 sm:hidden shrink-0" />

        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-rose-600/20 border border-rose-400/35 flex items-center justify-center text-rose-300 shrink-0">
              <User className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-white font-display truncate">
                Nepali Characters ({NEPALI_CHARACTERS.length})
              </h2>
              <p className="text-xs text-slate-400 truncate">
                Playable in-car, on-foot &amp; inside Nepal buildings
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] rounded-2xl bg-white/10 hover:bg-white/15 text-slate-200 flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Close Character Selector"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Character Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {NEPALI_CHARACTERS.map((char) => {
              const isSelected = char.id === selectedCharacterId;
              return (
                <button
                  key={char.id}
                  type="button"
                  onClick={() => handleSelect(char.id)}
                  className={`w-full p-3 rounded-2xl border text-left flex items-center gap-3 transition-all active:scale-[0.98] cursor-pointer ${
                    isSelected
                      ? 'bg-rose-600/20 border-rose-400 shadow-lg shadow-rose-900/20'
                      : 'bg-white/[0.04] hover:bg-white/[0.08] border-white/10'
                  }`}
                >
                  <CharacterPortrait profile={char} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-white truncate">
                        {char.name}
                      </span>
                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center shrink-0">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-medium text-amber-300/90 truncate mt-0.5">
                      {char.role}
                    </div>
                    <div className="text-[11px] text-slate-400 truncate mt-0.5">
                      {char.attireLabel}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-5 py-4 pb-safe border-t border-white/10 bg-black/35 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 shrink-0">
          {onOpenVsRace && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenVsRace();
              }}
              className="min-h-[48px] px-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Swords className="w-4 h-4" />
              <span>VS Race as {activeProfile.shortName}</span>
            </button>
          )}
          {playerMode === 'driving' && onEnterOnFootMode && (
            <button
              type="button"
              onClick={() => {
                onEnterOnFootMode();
                onClose();
              }}
              className="min-h-[48px] px-4 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Footprints className="w-4 h-4" />
              <span>Walk as {activeProfile.shortName}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[48px] px-5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Car className="w-4 h-4" />
            <span>Play as {activeProfile.shortName}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
