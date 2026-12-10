import React, { useState } from 'react';
import { Download, Share, PlusSquare, Smartphone, WifiOff, X, CheckCircle2 } from 'lucide-react';
import { usePWAInstall } from '../../../hooks/usePWAInstall';
import { useOnlineStatus } from '../../../hooks/useOnlineStatus';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'primary' | 'menu-row';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'compact',
  className = '',
}) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);
  const [justInstalled, setJustInstalled] = useState(false);

  // Automatically hide once running as an installed standalone mobile app
  if (isInstalled && !justInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        setJustInstalled(true);
      }
      return;
    }
    setShowGuideModal(true);
  };

  const renderTrigger = () => {
    if (justInstalled) {
      return (
        <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>App Installed</span>
        </div>
      );
    }

    if (variant === 'primary') {
      return (
        <button
          type="button"
          onClick={handleClick}
          className={`w-full min-h-[48px] px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 active:scale-[0.98] border border-white/20 text-white font-semibold text-sm flex items-center justify-center gap-2.5 transition-all cursor-pointer ${className}`}
        >
          <Smartphone className="w-4 h-4 text-rose-400 shrink-0" />
          <span>{isIOS ? 'Install App on iPhone' : 'Install Mobile App'}</span>
        </button>
      );
    }

    if (variant === 'menu-row') {
      return (
        <button
          type="button"
          onClick={handleClick}
          className={`w-full min-h-[48px] flex items-center justify-between px-3.5 py-2.5 rounded-2xl bg-rose-600/20 hover:bg-rose-600/30 active:scale-[0.98] border border-rose-500/40 text-rose-100 text-sm font-semibold transition-all cursor-pointer ${className}`}
        >
          <span className="flex items-center gap-2.5">
            <Download className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{isIOS ? 'Add to Home Screen' : 'Install App'}</span>
          </span>
          <span className="text-xs text-rose-300 font-medium">Offline Ready</span>
        </button>
      );
    }

    return (
      <button
        type="button"
        onClick={handleClick}
        className={`min-h-[40px] px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 active:scale-95 text-white text-xs font-semibold flex items-center gap-1.5 shadow-lg shadow-rose-950/50 transition-all cursor-pointer whitespace-nowrap shrink-0 ${className}`}
        title="Install Apex Horizon: Nepal as a standalone app"
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span>Install App</span>
      </button>
    );
  };

  return (
    <>
      {renderTrigger()}

      {showGuideModal && (
        <div
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-md p-0 sm:p-4 pointer-events-auto"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl bg-[#0d111a] border-t sm:border border-white/15 p-6 pb-safe shadow-2xl text-left space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-10 h-1.5 bg-white/20 rounded-full mx-auto sm:hidden" />

            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="Apex Horizon: Nepal"
                  width={48}
                  height={48}
                  className="w-12 h-12 rounded-2xl border border-white/15 shadow-lg shrink-0"
                />
                <div>
                  <h3 className="text-base font-bold text-white leading-tight">
                    Install Apex Horizon: Nepal
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Full-screen offline mobile app · No app store needed
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 flex items-center justify-center cursor-pointer"
                aria-label="Close install instructions"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-3 text-sm text-slate-200">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Tap the <strong className="text-white inline-flex items-center gap-1"><Share className="w-3.5 h-3.5 inline text-sky-400" /> Share</strong> button in the Safari toolbar below.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    Scroll down and tap <strong className="text-white inline-flex items-center gap-1"><PlusSquare className="w-3.5 h-3.5 inline text-rose-400" /> Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>
                    Open <strong className="text-white">Apex Nepal</strong> from your home screen for full-screen native gameplay.
                  </span>
                </li>
              </ol>
            ) : isAndroid ? (
              <ol className="space-y-3 text-sm text-slate-200">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Open your browser menu (<strong className="text-white">⋮</strong>) in the top-right corner.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    Tap <strong className="text-white">Install app</strong> or <strong className="text-white">Add to Home screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    3
                  </span>
                  <span>
                    Launch <strong className="text-white">Apex Nepal</strong> directly from your app drawer — works offline!
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-3 text-sm text-slate-200">
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    1
                  </span>
                  <span>
                    Click the <strong className="text-white">Install</strong> icon in your browser&apos;s address bar (or open browser menu → <strong className="text-white">Install Apex Horizon: Nepal</strong>).
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-rose-500/20 text-rose-300 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                    2
                  </span>
                  <span>
                    On your phone, open this app in Safari or Chrome and tap <strong className="text-white">Add to Home Screen</strong>.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full min-h-[48px] rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed top-safe left-1/2 -translate-x-1/2 z-[90] mt-2 flex items-center gap-2 rounded-xl bg-amber-500/95 px-3.5 py-1.5 text-xs font-semibold text-black shadow-xl pointer-events-none"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline Mode · Playing locally</span>
    </div>
  );
};
