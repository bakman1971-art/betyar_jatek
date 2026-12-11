import { useState } from 'react';
import { usePWAInstall } from '../hooks/usePWAInstall';

export function PWAInstallButton() {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-[2.5px] border-[#1E293B] bg-[#ECFDF5] px-4 text-sm font-bold text-[#065F46] shadow-[0_4px_0_#1E293B] transition-transform duration-100 hover:bg-[#D1FAE5] active:translate-y-[2px] active:shadow-[0_2px_0_#1E293B] whitespace-nowrap cursor-pointer"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="5" y="2" width="14" height="20" rx="2" ry="2" />
          <line x1="12" y1="18" x2="12.01" y2="18" />
        </svg>
        <span>Mobil app telepítése</span>
      </button>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1E293B]/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-sm rounded-[22px] border-[3px] border-[#1E293B] bg-[#FFFBF5] p-6 text-left shadow-[0_10px_0_#1E293B]">
            <h3 id="pwa-guide-title" className="font-display text-2xl font-bold text-[#1E293B]">
              {isIOS ? 'Telepítés iPhone / iPad telefonra' : 'Telepítés mobiltelefonra'}
            </h3>

            {isIOS ? (
              <ol className="mt-3 space-y-2 text-sm font-semibold text-[#334155]">
                <li>1. Nyisd meg a játékot Safariban, és koppints alul a <strong>Megosztás</strong> ikonra.</li>
                <li>2. Görgess lefelé, majd koppints a <strong>Hozzáadás a kezdőképernyőhöz</strong> gombra.</li>
                <li>3. Ezután Betyár ikonja megjelenik a telefonodon, és teljes képernyőn indul!</li>
              </ol>
            ) : (
              <ol className="mt-3 space-y-2 text-sm font-semibold text-[#334155]">
                <li>1. Nyisd meg a játék megosztott linkjét a telefonod Chrome böngészőjében.</li>
                <li>2. Koppints a jobb felső menüre (⋮), majd válaszd az <strong>Alkalmazás telepítése</strong> vagy a <strong>Hozzáadás a kezdőképernyőhöz</strong> pontot.</li>
                <li>3. Betyár saját ikonnal felkerül a főképernyőre, és internet nélkül is játszható lesz!</li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="font-display mt-5 flex min-h-[44px] w-full items-center justify-center rounded-xl border-[2.5px] border-[#1E293B] bg-[#F97316] px-4 text-base font-bold text-white shadow-[0_4px_0_#1E293B] active:translate-y-[2px] active:shadow-[0_2px_0_#1E293B] cursor-pointer"
            >
              Rendben
            </button>
          </div>
        </div>
      )}
    </>
  );
}
