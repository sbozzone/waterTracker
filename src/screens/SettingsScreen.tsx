import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import type { Unit, Vessel } from '@/domain/types';
import { useHydrationStore } from '@/store/useHydrationStore';
import { VESSEL_PRESETS } from '@/data/vessels';
import { formatVolume, ozToMl, toDisplay, unitLabel } from '@/domain/units';
import { Stepper } from '@/components/Stepper';
import { TimePicker } from '@/components/TimePicker';
import { SegmentedControl } from '@/components/SegmentedControl';
import { colors, radius, shadow, spacing, typography } from '@/theme';

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function ToggleRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: colors.primary, false: colors.ring }}
      />
    </View>
  );
}

export function SettingsScreen() {
  const settings = useHydrationStore(s => s.settings);
  const update = useHydrationStore(s => s.updateSettings);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Section title="Daily goal">
        <Stepper
          value={settings.goalMl}
          onChange={goalMl => update({ goalMl })}
          step={settings.unit === 'oz' ? Math.round(ozToMl(8)) : 100}
          min={settings.unit === 'oz' ? Math.round(ozToMl(24)) : 750}
          max={settings.unit === 'oz' ? Math.round(ozToMl(160)) : 5000}
          format={v => `${toDisplay(v, settings.unit)} ${unitLabel(settings.unit)}`}
        />
      </Section>

      <Section title="Units">
        <SegmentedControl<Unit>
          segments={[
            { value: 'oz', label: 'Ounces' },
            { value: 'ml', label: 'Milliliters' },
          ]}
          value={settings.unit}
          onChange={unit => update({ unit })}
        />
      </Section>

      <Section title="Hydration cutoff">
        <TimePicker
          value={settings.cutoffMinutes}
          onChange={cutoffMinutes => update({ cutoffMinutes })}
        />
        <Text style={styles.note}>Reminders stop after this time.</Text>
      </Section>

      <Section title="Default vessel">
        <SegmentedControl<string>
          segments={VESSEL_PRESETS.map(v => ({
            value: v.id,
            label: v.label,
            sub: formatVolume(v.volumeMl, settings.unit),
          }))}
          value={settings.defaultVessel.id}
          onChange={id =>
            update({
              defaultVessel:
                (VESSEL_PRESETS.find(v => v.id === id) as Vessel) ?? VESSEL_PRESETS[0],
            })
          }
        />
      </Section>

      <Section title="Reminders">
        <ToggleRow
          label="Enable reminders"
          value={settings.remindersEnabled}
          onChange={remindersEnabled => update({ remindersEnabled })}
        />
        <View style={styles.divider} />
        <Text style={styles.rowLabel}>Reminder spacing (minutes)</Text>
        <View style={styles.bounds}>
          <View style={styles.bound}>
            <Text style={styles.boundLabel}>Min</Text>
            <Stepper
              value={settings.minIntervalMin}
              onChange={minIntervalMin =>
                update({ minIntervalMin: Math.min(minIntervalMin, settings.maxIntervalMin) })
              }
              step={5}
              min={10}
              max={settings.maxIntervalMin}
              format={v => `${v}m`}
            />
          </View>
          <View style={styles.bound}>
            <Text style={styles.boundLabel}>Max</Text>
            <Stepper
              value={settings.maxIntervalMin}
              onChange={maxIntervalMin =>
                update({ maxIntervalMin: Math.max(maxIntervalMin, settings.minIntervalMin) })
              }
              step={15}
              min={settings.minIntervalMin}
              max={240}
              format={v => `${v}m`}
            />
          </View>
        </View>
      </Section>

      <Section title="Celebration">
        <ToggleRow
          label="Sound on goal completion"
          value={settings.soundEnabled}
          onChange={soundEnabled => update({ soundEnabled })}
        />
      </Section>

      <Text style={styles.footer}>Hydrate Better · drink ahead, sleep easy 🌊</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  section: { marginBottom: spacing.xl },
  sectionTitle: {
    ...typography.caption,
    color: colors.textLo,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: spacing.sm,
    marginLeft: spacing.sm,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    ...shadow,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowLabel: { ...typography.body, color: colors.textHi },
  divider: { height: 1, backgroundColor: colors.surfaceAlt, marginVertical: spacing.md },
  note: { ...typography.caption, color: colors.textLo, textAlign: 'center', marginTop: spacing.md },
  bounds: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  bound: { flex: 1, alignItems: 'center' },
  boundLabel: { ...typography.caption, color: colors.textLo, marginBottom: spacing.sm },
  footer: {
    ...typography.caption,
    color: colors.textLo,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
