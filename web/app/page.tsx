'use client';

import { useEffect, useState } from 'react';
import { useApp } from '~/lib/useApp';
import { Splash } from '~/components/Splash';
import { Onboarding } from '~/components/Onboarding';
import { Home } from '~/components/Home';
import { Settings } from '~/components/Settings';
import { Celebration } from '~/components/Celebration';

export default function Page() {
  const app = useApp();
  const [splashDone, setSplashDone] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setSplashDone(true), 1200);
    return () => clearTimeout(id);
  }, []);

  // Register the service worker for installability + notification display.
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  let content;
  if (!app.hydrated || !splashDone) {
    content = <Splash />;
  } else if (!app.onboarded) {
    content = <Onboarding onDone={app.completeOnboarding} />;
  } else if (showSettings) {
    content = (
      <Settings settings={app.settings} update={app.updateSettings} onClose={() => setShowSettings(false)} />
    );
  } else {
    content = <Home app={app} onOpenSettings={() => setShowSettings(true)} />;
  }

  return (
    <div className="shell">
      <div style={{ position: 'relative', width: '100%', maxWidth: 440 }}>
        {content}
        <Celebration
          visible={app.celebrate}
          soundEnabled={app.settings.soundEnabled}
          onDismiss={app.dismissCelebration}
        />
      </div>
    </div>
  );
}
