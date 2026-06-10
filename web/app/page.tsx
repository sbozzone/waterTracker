'use client';

import { useEffect, useState } from 'react';
import { useApp } from '~/lib/useApp';
import { Ambient, dayPhase } from '~/components/Ambient';
import { Splash } from '~/components/Splash';
import { Onboarding } from '~/components/Onboarding';
import { Home } from '~/components/Home';
import { Settings } from '~/components/Settings';
import { History } from '~/components/History';
import { Celebration } from '~/components/Celebration';
import { storage } from '~/lib/storage';

export default function Page() {
  const app = useApp();
  const [splashDismissed, setSplashDismissed] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  // Register the service worker for installability + notification display.
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }
  }, []);

  // The splash always covers initial load; once hydrated it stays up until the
  // user taps to continue — unless they've turned it off in settings.
  const splashVisible = !app.hydrated || (app.settings.showSplash && !splashDismissed);

  let content;
  if (splashVisible) {
    content = (
      <Splash
        dismissable={app.hydrated}
        onDismiss={dontShowAgain => {
          setSplashDismissed(true);
          if (dontShowAgain) app.updateSettings({ showSplash: false });
        }}
      />
    );
  } else if (!app.onboarded) {
    content = <Onboarding onDone={app.completeOnboarding} />;
  } else if (showSettings) {
    content = (
      <Settings settings={app.settings} update={app.updateSettings} onClose={() => setShowSettings(false)} />
    );
  } else if (showHistory) {
    content = (
      <History history={storage.getHistory()} today={app.today} unit={app.settings.unit} onClose={() => setShowHistory(false)} />
    );
  } else {
    content = (
      <Home
        app={app}
        onOpenSettings={() => setShowSettings(true)}
        onOpenHistory={() => setShowHistory(true)}
      />
    );
  }

  // SSR has no reliable clock vs. the client; render a fixed phase until the
  // app hydrates so the data-phase attribute matches and React can take over.
  const phase = app.hydrated ? dayPhase(app.now) : 'day';

  return (
    <div className="shell">
      <div className="phone" data-phase={phase}>
        <Ambient phase={phase} />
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
