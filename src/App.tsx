/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { CarGame } from './components/game/CarGame';
import { OfflineIndicator } from './components/game/hud/PWAInstallButton';

export default function App() {
  const [isMaximized, setIsMaximized] = useState(true);

  // Sync canonical URL and prevent iOS Safari pinch-zoom gesture inside the game canvas
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const host = window.location.hostname;
    const canonicalUrl =
      host === 'wining.free.je'
        ? `https://wining.free.je${window.location.pathname}`
        : window.location.origin + window.location.pathname;

    const canonicalLink = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalLink) {
      canonicalLink.setAttribute('href', canonicalUrl);
    }

    const preventGesture = (e: Event) => e.preventDefault();
    document.addEventListener('gesturestart', preventGesture, { passive: false });
    document.addEventListener('gesturechange', preventGesture, { passive: false });

    return () => {
      document.removeEventListener('gesturestart', preventGesture);
      document.removeEventListener('gesturechange', preventGesture);
    };
  }, []);

  return (
    <main
      aria-label="Apex Horizon: Nepal — 3D Himalayan Supercar Driving App"
      className="fixed inset-0 w-full h-[100dvh] overflow-hidden bg-[#06070a] text-[#eceef2] font-sans select-none touch-none"
    >
      <h1 className="sr-only">Apex Horizon: Nepal — 3D Open-World Driving App</h1>
      <OfflineIndicator />
      <CarGame
        isMaximized={isMaximized}
        onToggleMaximize={() => setIsMaximized((prev) => !prev)}
      />
    </main>
  );
}
