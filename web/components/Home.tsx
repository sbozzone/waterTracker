'use client';

import { useState } from 'react';
import type { useApp } from '~/lib/useApp';
import { useTip } from '~/lib/useTip';
import { formatMinuteOfDay, minutesSinceMidnight } from '@/domain/time';
import { formatVolume, toDisplay, unitLabel } from '@/domain/units';
import { encouragingMessage } from '@/data/messages';
import { Ring } from './Ring';
import { PaceIndicator } from './PaceIndicator';
import { QuickLog } from './QuickLog';
import { DrinkLog } from './DrinkLog';
import { TipCard } from './TipCard';
import { ConfirmDialog } from './ConfirmDialog';

const PACE_VAR = { ahead: 'var(--ahead)', on: 'var(--on)', behind: 'var(--behind)' } as const;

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

  const goalMet = consumed >= settings.goalMl;
  const pastCutoff = minutesSinceMidnight(now) >= settings.cutoffMinutes;
  const paceFraction = Math.min(1, expected / Math.max(1, settings.goalMl));

  let reminderLine: string;
  if (goalMet) reminderLine = "Goal reached — you're set for the day. 🎉";
  else if (pastCutoff) reminderLine = 'Past your cutoff — rest up and ease off fluids. 🌙';
  else if (plan.reason === 'no-drink') reminderLine = 'Log your first drink to start smart reminders.';
  else if (plan.nextAt) reminderLine = `Next nudge around ${formatMinuteOfDay(minutesSinceMidnight(plan.nextAt))}`;
  else reminderLine = 'Stay easy and keep sipping.';

  return (
    <div className="phone">
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '20px 20px 0' }}>
        <div>
          <div className="h-sub">Today&apos;s hydration</div>
          <div className="muted" style={{ fontSize: 13, marginTop: 2, maxWidth: 260 }}>
            {encouragingMessage(status, consumed)}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            onClick={onOpenHistory}
            aria-label="History"
            style={{ width: 44, height: 44, borderRadius: 22, background: 'var(--surface)', color: 'var(--primary-dk)', fontSize: 20, boxShadow: 'var(--shadow)' }}
          >
            📈
          </button>
          <button
            onClick={onOpenSettings}
            aria-label="Settings"
            style={{ width: 44, height: 44, borderRadius: 22, background: 'var(--surface)', color: 'var(--primary-dk)', fontSize: 20, boxShadow: 'var(--shadow)' }}
          >
            ⚙
          </button>
        </div>
      </div>

      <div className="scroll" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
        <Ring
          fraction={fraction}
          paceFraction={paceFraction}
          color={PACE_VAR[status]}
          centerLabel={String(toDisplay(consumed, settings.unit))}
          centerSub={`of ${toDisplay(settings.goalMl, settings.unit)} ${unitLabel(settings.unit)}`}
        />

        <PaceIndicator status={status} deltaMl={paceDelta} unit={settings.unit} />

        <div className="h-sub">{goalMet ? 'Goal complete!' : `${formatVolume(remaining, settings.unit)} to go`}</div>
        <div className="muted center" style={{ fontSize: 13, marginTop: -8 }}>{reminderLine}</div>

        <QuickLog defaultVessel={settings.defaultVessel} unit={settings.unit} onLog={logDrink} />

        {lastEntry && (
          <button
            className="btn-ghost"
            style={{ height: 44, fontSize: 15 }}
            onClick={() => setConfirmUndo(true)}
            aria-label="Undo last drink"
          >
            ↩ Undo last ({formatVolume(lastEntry.volumeMl, settings.unit)})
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
