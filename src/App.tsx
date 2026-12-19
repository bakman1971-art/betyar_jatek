import { useEffect, useRef, useState } from 'react';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import { PugGymEngine } from './game/engine';
import { SoundEngine } from './game/sound';
import { downloadStandaloneHtml } from './game/standaloneHtml';
import { HudSnapshot } from './game/types';

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill={filled ? '#EF4444' : '#CBD5E1'}
      stroke="#1E293B"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`transition-transform duration-200 ${filled ? 'scale-100' : 'scale-90 opacity-40'}`}
      aria-hidden="true"
    >
      <path d="M12 21s-7.5-4.8-9.6-9.2C.9 8.6 2.6 5 6.2 5c2.1 0 3.7 1.1 4.8 2.6C12.1 6.1 13.7 5 15.8 5c3.6 0 5.3 3.6 3.8 6.8C19.5 16.2 12 21 12 21z" />
    </svg>
  );
}

function VolumeIcon({ muted }: { muted: boolean }) {
  return muted ? (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <line x1="23" y1="9" x2="17" y2="15" />
      <line x1="17" y1="9" x2="23" y2="15" />
    </svg>
  ) : (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
      <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
      <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
    </svg>
  );
}

function DownloadIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  );
}

function BetyarPortrait() {
  const [imgFailed, setImgFailed] = useState(false);

  if (imgFailed) {
    return (
      <div className="mx-auto flex h-24 w-32 items-center justify-center rounded-2xl border-[3px] border-[#1E293B] bg-[#DCFCE7] font-display text-lg font-bold text-[#15803D] shadow-[0_4px_0_#1E293B]">
        Betyár
      </div>
    );
  }

  return (
    <div className="mx-auto w-32 overflow-hidden rounded-2xl border-[3px] border-[#1E293B] bg-[#DCFCE7] shadow-[0_4px_0_#1E293B]">
      <img
        src="/assets/aistudio/betyar1_958ed8f5.jpg"
        alt="Betyár, a zöld pulóveres mopsz"
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className="block h-24 w-full object-cover"
      />
    </div>
  );
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgVideoRef = useRef<HTMLVideoElement | null>(null);
  const engineRef = useRef<PugGymEngine | null>(null);
  const soundRef = useRef<SoundEngine | null>(null);

  const [hud, setHud] = useState<HudSnapshot>({
    phase: 'MENU',
    score: 0,
    highScore: 0,
    lives: 3,
    maxLives: 3,
    level: 1,
    bounces: 0,
    bonesCaught: 0,
    isNewRecord: false,
  });
  const [muted, setMuted] = useState<boolean>(false);
  const [downloadedNotice, setDownloadedNotice] = useState<boolean>(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const sound = new SoundEngine();
    soundRef.current = sound;
    setMuted(sound.isMuted());

    const engine = new PugGymEngine(canvas, sound, (snapshot) => {
      setHud(snapshot);
    });
    engineRef.current = engine;

    const ensureVideoPlaying = () => {
      const video = bgVideoRef.current;
      if (video && video.paused) {
        video.play().catch(() => {});
      }
    };
    ensureVideoPlaying();
    document.addEventListener('visibilitychange', ensureVideoPlaying);

    return () => {
      document.removeEventListener('visibilitychange', ensureVideoPlaying);
      engine.destroy();
      engineRef.current = null;
    };
  }, []);

  const handleStart = () => {
    bgVideoRef.current?.play().catch(() => {});
    engineRef.current?.startNewGame();
  };

  const handlePauseToggle = () => {
    engineRef.current?.togglePause();
  };

  const handleMuteToggle = () => {
    if (!soundRef.current) return;
    const nextMuted = soundRef.current.toggleMute();
    setMuted(nextMuted);
  };

  const handleReturnToMenu = () => {
    engineRef.current?.returnToMenu();
  };

  const handleDownloadHtml = async () => {
    await downloadStandaloneHtml();
    setDownloadedNotice(true);
    setTimeout(() => setDownloadedNotice(false), 3000);
  };

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[#FFF8EE] text-[#1E293B]">
      {/* Looping Cartoon Gym Pug Background Video */}
      <video
        ref={bgVideoRef}
        src="/assets/aistudio/A_cute_cartoon_pug_with_a_blue_bow_tie_dances_happily_in_a_colorful_gym__bouncing_a_ball_on_his_head__wagging_his_tail__funny_and_cheerful__smooth_animation_e04ca5ac.mp4"
        poster="/assets/aistudio/betyar_maci_d85350c8.jpeg"
        autoPlay
        loop
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover"
      />
      {/* Subtle contrast scrim so foreground ball, bones, dumbbells, and Betyár pop clearly */}
      <div
        className="pointer-events-none absolute inset-0 bg-[#0F172A]/12"
        aria-hidden="true"
      />

      {/* Isolated 60fps Transparent Canvas Container */}
      <div className="absolute inset-0">
        <canvas
          ref={canvasRef}
          className="block h-full w-full touch-none"
          aria-label="Mopsz Kondi játéktér"
        />
      </div>

      {/* Unobtrusive Active Gameplay HUD */}
      {hud.phase !== 'MENU' && (
        <header className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-wrap items-start justify-between gap-3 p-3 sm:p-4">
          {/* Top-Left Score & Level Cluster */}
          <div className="flex items-center gap-4 rounded-2xl border-[2.5px] border-[#1E293B] bg-[#FFFBF5]/95 px-4 py-2 shadow-[0_4px_0_#1E293B]">
            <div>
              <div className="text-[11px] font-bold tracking-wide text-[#64748B]">Pontszám</div>
              <div className="font-display tabular-nums text-xl font-bold leading-tight text-[#EA580C] sm:text-2xl">
                {hud.score}
              </div>
            </div>
            <div className="h-7 w-[1.5px] bg-[#E2D5C1]" aria-hidden="true" />
            <div>
              <div className="text-[11px] font-bold tracking-wide text-[#64748B]">Rekord</div>
              <div className="font-display tabular-nums text-xl font-bold leading-tight text-[#1E293B] sm:text-2xl">
                {hud.highScore}
              </div>
            </div>
            <div className="h-7 w-[1.5px] bg-[#E2D5C1]" aria-hidden="true" />
            <div>
              <div className="text-[11px] font-bold tracking-wide text-[#64748B]">Szint</div>
              <div className="font-display tabular-nums text-xl font-bold leading-tight text-[#0D9488] sm:text-2xl">
                {hud.level}
              </div>
            </div>
          </div>

          {/* Top-Right Lives & Action Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            <div
              className="flex items-center gap-1.5 rounded-2xl border-[2.5px] border-[#1E293B] bg-[#FFFBF5]/95 px-3 py-2.5 shadow-[0_4px_0_#1E293B]"
              aria-label={`Életek száma: ${hud.lives} / ${hud.maxLives}`}
            >
              {Array.from({ length: hud.maxLives }).map((_, i) => (
                <HeartIcon key={i} filled={i < hud.lives} />
              ))}
              <span className="ml-1 font-display tabular-nums text-sm font-bold text-[#1E293B]">
                {hud.lives}/{hud.maxLives}
              </span>
            </div>

            <div className="pointer-events-auto flex items-center gap-2">
              <button
                type="button"
                onClick={handleMuteToggle}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1.5 rounded-xl border-[2.5px] border-[#1E293B] bg-[#FFFBF5] px-3 text-sm font-bold text-[#1E293B] shadow-[0_4px_0_#1E293B] transition-transform duration-100 hover:bg-[#FFF5E6] active:translate-y-[3px] active:shadow-[0_1px_0_#1E293B] whitespace-nowrap shrink-0 cursor-pointer"
                aria-label={muted ? 'Hang bekapcsolása' : 'Hang némítása'}
                title={muted ? 'Hang bekapcsolása' : 'Hang némítása'}
              >
                <VolumeIcon muted={muted} />
                <span className="hidden sm:inline">{muted ? 'Néma' : 'Hang'}</span>
              </button>

              <button
                type="button"
                onClick={handlePauseToggle}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border-[2.5px] border-[#1E293B] bg-[#FFFBF5] px-3.5 text-sm font-bold text-[#1E293B] shadow-[0_4px_0_#1E293B] transition-transform duration-100 hover:bg-[#FFF5E6] active:translate-y-[3px] active:shadow-[0_1px_0_#1E293B] whitespace-nowrap shrink-0 cursor-pointer"
              >
                {hud.phase === 'PAUSED' ? 'Folytatás' : 'Szünet'}
              </button>

              <button
                type="button"
                onClick={handleStart}
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border-[2.5px] border-[#1E293B] bg-[#FFFBF5] px-3.5 text-sm font-bold text-[#1E293B] shadow-[0_4px_0_#1E293B] transition-transform duration-100 hover:bg-[#FFF5E6] active:translate-y-[3px] active:shadow-[0_1px_0_#1E293B] whitespace-nowrap shrink-0 cursor-pointer"
              >
                Újra
              </button>
            </div>
          </div>
        </header>
      )}

      {/* Title Screen Modal */}
      {hud.phase === 'MENU' && (
        <section
          className="absolute inset-0 z-20 flex items-center justify-center bg-[#1E293B]/20 p-4"
          aria-label="Főmenü"
        >
          <div className="w-full max-w-[440px] rounded-[24px] border-[3px] border-[#1E293B] bg-[#FFFBF5] p-6 text-center shadow-[0_10px_0_#1E293B] sm:p-7">
            <BetyarPortrait />

            <h1 className="font-display mt-3 text-3xl font-bold tracking-tight text-[#1E293B] sm:text-4xl text-balance">
              Betyár Kondi
            </h1>
            <p className="mt-1.5 text-sm font-semibold text-[#475569]">
              Segíts Betyárnak, a zöld pulcsis mopsznak a levegőben tartani a labdát!
            </p>

            {/* Clear Beginner Rule Breakdown */}
            <div className="mt-5 space-y-2.5 rounded-2xl border-2 border-[#E2D5C1] bg-[#FFF5E6] p-4 text-left text-sm font-semibold text-[#334155]">
              <div className="flex items-center gap-3">
                <span className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-[#1E293B] bg-[#F97316]" aria-hidden="true" />
                <span>Labda fejelése: +10 pont (középen +15 pont)</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-[#1E293B] bg-[#10B981]" aria-hidden="true" />
                <span>Csont elkapása: +25 bónusz pont</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-[#1E293B] bg-[#EF4444]" aria-hidden="true" />
                <span>Súlyzó vagy leejtett labda: -1 élet (3 élet)</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStart}
              className="font-display mt-5 flex min-h-[50px] w-full items-center justify-center rounded-2xl border-[3px] border-[#1E293B] bg-[#F97316] px-6 text-xl font-bold text-white shadow-[0_5px_0_#1E293B] transition-transform duration-100 hover:bg-[#EA580C] active:translate-y-[3px] active:shadow-[0_2px_0_#1E293B] cursor-pointer"
            >
              Játék indítása
            </button>

            <div className="mt-3 flex items-center gap-2.5">
              <button
                type="button"
                onClick={handleDownloadHtml}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border-[2.5px] border-[#1E293B] bg-white px-3 text-sm font-bold text-[#1E293B] shadow-[0_4px_0_#1E293B] transition-transform duration-100 hover:bg-[#F8FAFC] active:translate-y-[2px] active:shadow-[0_2px_0_#1E293B] whitespace-nowrap cursor-pointer"
              >
                <DownloadIcon />
                <span>Letöltés HTML-ként</span>
              </button>

              <button
                type="button"
                onClick={handleMuteToggle}
                className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border-[2.5px] border-[#1E293B] bg-white px-4 text-sm font-bold text-[#1E293B] shadow-[0_4px_0_#1E293B] transition-transform duration-100 hover:bg-[#F8FAFC] active:translate-y-[2px] active:shadow-[0_2px_0_#1E293B] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <VolumeIcon muted={muted} />
                <span>{muted ? 'Hang: Ki' : 'Hang: Be'}</span>
              </button>
            </div>

            <PWAInstallButton />

            {downloadedNotice && (
              <p className="mt-2.5 text-xs font-bold text-[#059669]">
                Letöltve: betyar-kondi.html (offline is futtatható egyfájlos változat)
              </p>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-xs font-semibold text-[#64748B]">
              <span className="tabular-nums">Rekord: {hud.highScore} pont</span>
              <span aria-hidden="true">·</span>
              <span>← → / A D Mozgás</span>
              <span aria-hidden="true">·</span>
              <span>Egér / Érintés</span>
              <span aria-hidden="true">·</span>
              <span>Esc Szünet</span>
            </div>
          </div>
        </section>
      )}

      {/* Pause Modal */}
      {hud.phase === 'PAUSED' && (
        <section
          className="absolute inset-0 z-20 flex items-center justify-center bg-[#1E293B]/35 p-4"
          aria-label="Szüneteltetve"
        >
          <div className="w-full max-w-[380px] rounded-[24px] border-[3px] border-[#1E293B] bg-[#FFFBF5] p-6 text-center shadow-[0_10px_0_#1E293B]">
            <h2 className="font-display text-3xl font-bold text-[#1E293B]">Szünet</h2>
            <p className="mt-1.5 text-sm font-semibold text-[#475569]">
              Betyár épp kifújja magát a törölközőjével.
            </p>

            <button
              type="button"
              onClick={handlePauseToggle}
              className="font-display mt-5 flex min-h-[48px] w-full items-center justify-center rounded-2xl border-[3px] border-[#1E293B] bg-[#F97316] px-6 text-lg font-bold text-white shadow-[0_5px_0_#1E293B] transition-transform duration-100 hover:bg-[#EA580C] active:translate-y-[3px] active:shadow-[0_2px_0_#1E293B] cursor-pointer"
            >
              Folytatás
            </button>

            <div className="mt-3 flex gap-2.5">
              <button
                type="button"
                onClick={handleStart}
                className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl border-[2.5px] border-[#1E293B] bg-white px-3 text-sm font-bold text-[#1E293B] shadow-[0_4px_0_#1E293B] active:translate-y-[2px] active:shadow-[0_2px_0_#1E293B] cursor-pointer"
              >
                Újraindítás
              </button>
              <button
                type="button"
                onClick={handleReturnToMenu}
                className="flex min-h-[44px] flex-1 items-center justify-center rounded-xl border-[2.5px] border-[#1E293B] bg-white px-3 text-sm font-bold text-[#1E293B] shadow-[0_4px_0_#1E293B] active:translate-y-[2px] active:shadow-[0_2px_0_#1E293B] cursor-pointer"
              >
                Főmenü
              </button>
            </div>

            <button
              type="button"
              onClick={handleDownloadHtml}
              className="mt-2.5 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border-[2.5px] border-[#1E293B] bg-white px-3 text-sm font-bold text-[#1E293B] shadow-[0_4px_0_#1E293B] active:translate-y-[2px] active:shadow-[0_2px_0_#1E293B] whitespace-nowrap cursor-pointer"
            >
              <DownloadIcon />
              <span>Letöltés HTML-ként</span>
            </button>

            {downloadedNotice && (
              <p className="mt-2.5 text-xs font-bold text-[#059669]">
                Letöltve: betyar-kondi.html
              </p>
            )}
          </div>
        </section>
      )}

      {/* Game Over Modal */}
      {hud.phase === 'GAME_OVER' && (
        <section
          className="absolute inset-0 z-20 flex items-center justify-center bg-[#1E293B]/35 p-4"
          aria-label="Játék vége"
        >
          <div className="w-full max-w-[430px] rounded-[24px] border-[3px] border-[#1E293B] bg-[#FFFBF5] p-6 text-center shadow-[0_10px_0_#1E293B]">
            {hud.isNewRecord && (
              <div className="mb-1 text-sm font-extrabold text-[#059669]">
                Új egyéni rekord!
              </div>
            )}

            <h2 className="font-display text-3xl font-bold text-[#1E293B]">Játék vége!</h2>
            <p className="mt-1 text-sm font-semibold text-[#475569]">
              Szép edzés volt! Betyár készen áll a következő körre.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3 tabular-nums">
              <div className="rounded-xl border-2 border-[#E2D5C1] bg-[#FFF5E6] p-3">
                <div className="text-xs font-bold text-[#64748B]">Elért pont</div>
                <div className="font-display text-2xl font-bold text-[#EA580C]">{hud.score}</div>
              </div>
              <div className="rounded-xl border-2 border-[#E2D5C1] bg-[#FFF5E6] p-3">
                <div className="text-xs font-bold text-[#64748B]">Rekord</div>
                <div className="font-display text-2xl font-bold text-[#1E293B]">{hud.highScore}</div>
              </div>
              <div className="rounded-xl border-2 border-[#E2D5C1] bg-[#FFF5E6] p-3">
                <div className="text-xs font-bold text-[#64748B]">Fejelések</div>
                <div className="font-display text-2xl font-bold text-[#1E293B]">{hud.bounces}</div>
              </div>
              <div className="rounded-xl border-2 border-[#E2D5C1] bg-[#FFF5E6] p-3">
                <div className="text-xs font-bold text-[#64748B]">Elkapott csontok</div>
                <div className="font-display text-2xl font-bold text-[#059669]">{hud.bonesCaught}</div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStart}
              className="font-display mt-5 flex min-h-[50px] w-full items-center justify-center rounded-2xl border-[3px] border-[#1E293B] bg-[#F97316] px-6 text-xl font-bold text-white shadow-[0_5px_0_#1E293B] transition-transform duration-100 hover:bg-[#EA580C] active:translate-y-[3px] active:shadow-[0_2px_0_#1E293B] cursor-pointer"
            >
              Újraindítás
            </button>

            <div className="mt-3 flex gap-2.5">
              <button
                type="button"
                onClick={handleDownloadHtml}
                className="flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-xl border-[2.5px] border-[#1E293B] bg-white px-3 text-sm font-bold text-[#1E293B] shadow-[0_4px_0_#1E293B] active:translate-y-[2px] active:shadow-[0_2px_0_#1E293B] whitespace-nowrap cursor-pointer"
              >
                <DownloadIcon />
                <span>Letöltés HTML-ként</span>
              </button>
              <button
                type="button"
                onClick={handleReturnToMenu}
                className="flex min-h-[44px] items-center justify-center rounded-xl border-[2.5px] border-[#1E293B] bg-white px-4 text-sm font-bold text-[#1E293B] shadow-[0_4px_0_#1E293B] active:translate-y-[2px] active:shadow-[0_2px_0_#1E293B] whitespace-nowrap cursor-pointer"
              >
                Főmenü
              </button>
            </div>

            {downloadedNotice && (
              <p className="mt-2.5 text-xs font-bold text-[#059669]">
                Letöltve: betyar-kondi.html
              </p>
            )}
          </div>
        </section>
      )}

      <OfflineIndicator />
    </main>
  );
}
