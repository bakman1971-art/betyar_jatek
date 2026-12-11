import { useEffect, useState } from 'react';

export function OfflineIndicator() {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline) return null;

  return (
    <div className="pointer-events-none fixed bottom-3 left-3 z-40 rounded-xl border-2 border-[#1E293B] bg-[#FEF3C7] px-3 py-1.5 text-xs font-bold text-[#92400E] shadow-[0_3px_0_#1E293B]">
      Offline mód — A játék internet nélkül is fut
    </div>
  );
}
