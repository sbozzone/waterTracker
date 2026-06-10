'use client';

import { useMemo, useState } from 'react';
import type { useApp } from '~/lib/useApp';
import { useTip } from '~/lib/useTip';
import { formatMinuteOfDay, minutesSinceMidnight } from '@/domain/time';
import { formatVolume, toDisplay, unitLabel } from '@/domain/units';
import { currentStreak } from '@/domain/streak';
import { encouragingMessage } from '@/data/messages';
import { storage } from '~/lib/storage';
import { Ring } from './Ring';
import { PaceIndicator } from './PaceIndicator';
import { QuickLog } from './QuickLog';
import { DrinkLog } from './DrinkLog';
import { TipCard } from './TipCard';
import { ConfirmDialog } from './ConfirmDialog';
import { BellIcon, ChartIcon, FlameIcon, GearIcon, MoonIcon, UndoIcon } from './Icons';

const PACE_VAR = { ahead: 'var(--ahead)', on: 'var(--on)', behind: 'var(--behind)' } as const;

function greetingFor(now: number): string {
  const h = new Date(now).getHours();
  if (h >= 5 && h < 12) return 'Good morning';
  if (h >= 12 && h < 17) return 'Good afternoon';
  if (h >= 17 && h < 21) return 'Good evening';
  return 'Winding down';
}

export function Home({
  app,
  onOpenSettings,
  onOpenHistory,
}: {
  app: ReturnType<typeof useApp>;
  onOpenSettings: () => void;
  onOpenHistory: () => void;
}) {
  const { settings, now, derived, today, logDrink, undoLast, removeEntry } = app;
  const { consumed, remaining, expected, fraction, paceDelta, status, plan } = derived;
  const { tip, next } = useTip();
  const lastEntry = today.entries[today.entries.length - 1];
  const [confirmUndo, setConfirmUndo] = useState(false);
  const [toast, setToast] = useState<{ id: number; label: string } | null>(null);

  const goalMet = consumed >= settings.goalMl;
  const pastCutoff = minutesSinceMidnight(now) >= settings.cutoffMinutes;
  const paceFraction = Math.min(1, expected / Math.max(1, settings.goalMl));

  const streak = useMemo(
    () => currentStreak(storage.getHistory(), today),
    [today],
  );

  let reminderIcon = <BellIcon size={15} />;
  let reminderLine: string;
  if (goalMet) {
    reminderLine = "Goal reached — you're set for the day";
  } else if (pastCutoff) {
    reminderLine = 'Past your cutoff — rest up and ease off fluids';
    reminderIcon = <MoonIcon size={15} />;
  } else if (plan.reason === 'no-drink') {
    reminderLine = 'Log your first drink to start smart reminders';
  } else if (plan.nextAt) {
    reminderLine = `Next nudge around ${formatMinuteOfDay(minutesSinceMidnight(plan.nextAt))}`;
  } else {
    reminderLine = 'Stay easy and keep sipping';
  }

  const log = (ml: number) => {
    logDrink(ml);
    setToast({ id: Date.now(), label: `+${formatVolume(ml, settings.unit)}` });
  };

  return (
    <div className="screen">
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          padding: '20px 20px 0',
        }}
      >
        <div>
          <div className="h-title">{greetingFor(now)}</div>
          <div className="muted" style={{ fontSize: 13.5, fontWeight: 500, marginTop: 3, maxWidth: 250 }}>
            {encouragingMessage(status, consumed)}
          </div>
          {streak > 0 && (
            <div className="glass-pill pop-in" style={{ marginTop: 10, padding: '5px 12px' }}>
              <span className="flame" style={{ color: '#ff9f43' }}>
                <FlameIcon size={15} />
              </span>
              <span style={{ fontSize: 12.5 }}>
                {streak}-day streak{goalMet ? '' : ' — finish today to keep it'}
              </span>
            </div>
          )}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={onOpenHistory} aria-label="History" className="icon-btn">
            <ChartIcon size={21} />
          </button>
          <button onClick={onOpenSettings} aria-label="Settings" className="icon-btn">
            <GearIcon size={21} />
          </button>
        </div>
      </div>

      <div className="scroll" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
        <div style={{ position: 'relative', marginTop: 2 }}>
          <Ring
            fraction={fraction}
            paceFraction={paceFraction}
            color={PACE_VAR[status]}
            centerLabel={String(toDisplay(consumed, settings.unit))}
            centerSub={`of ${toDisplay(settings.goalMl, settings.unit)} ${unitLabel(settings.unit)}`}
            pulseKey={today.entries.length}
          />
          {toast && (
            <div
              key={toast.id}
              className="float-toast"
              onAnimationEnd={() => setToast(t => (t?.id === toast.id ? null : t))}
              style={{
                position: 'absolute',
                left: '50%',
                top: 14,
                padding: '6px 14px',
                borderRadius: 999,
                background: 'linear-gradient(135deg, var(--water-top), var(--water-deep))',
                color: '#fff',
                fontWeight: 800,
                fontSize: 15,
                boxShadow: '0 8px 20px rgba(22,104,201,0.4)',
              }}
            >
              {toast.label}
            </div>
          )}
        </div>

        <PaceIndicator status={status} deltaMl={paceDelta} unit={settings.unit} />

        <div style={{ textAlign: 'center' }}>
          <div className="h-sub" style={{ fontSize: 19 }}>
            {goalMet ? 'Goal complete!' : `${formatVolume(remaining, settings.unit)} to go`}
          </div>
          <div
            className="muted"
            style={{
              fontSize: 13,
              fontWeight: 600,
              marginTop: 5,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
            }}
          >
            {reminderIcon}
            {reminderLine}
          </div>
        </div>

        <QuickLog defaultVessel={settings.defaultVessel} unit={settings.unit} onLog={log} />

        {lastEntry && (
          <button
            className="btn-ghost"
            style={{
              height: 44,
              fontSize: 14,
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
            }}
            onClick={() => setConfirmUndo(true)}
            aria-label="Undo last drink"
          >
            <UndoIcon size={16} />
            Undo last ({formatVolume(lastEntry.volumeMl, settings.unit)})
          </button>
        )}

        <DrinkLog entries={today.entries} unit={settings.unit} onRemove={removeEntry} />

        <TipCard tip={tip} onNext={next} />
      </div>

      {confirmUndo && lastEntry && (
        <ConfirmDialog
          title="Undo last drink?"
          message={`This removes your most recent ${formatVolume(lastEntry.volumeMl, settings.unit)} drink.`}
          confirmLabel="Undo"
          onConfirm={() => {
            undoLast();
            setConfirmUndo(false);
          }}
          onCancel={() => setConfirmUndo(false)}
        />
      )}
    </div>
  );
}
