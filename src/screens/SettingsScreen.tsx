import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import type { Unit, Vessel } from '@/domain/types';
import { useHydrationStore } from '@/store/useHydrationStore';
import { VESSEL_PRESETS } from '@/data/vessels';
import { formatVolume, ozToMl, toDisplay, unitLabel } from '@/domain/units';
import { Stepper } from '@/components/Stepper';
import { TimePicker } from '@/components/TimePicker';
import { SegmentedControl } from '@/components/SegmentedControl';
import { ScreenBackground } from '@/components/ScreenBackground';
import { GlassCard, IconButton } from '@/components/glass';
import { BackIcon } from '@/components/Icons';
import { brand } from '@/theme/phases';
import { spacing, typography } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Settings'>;

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={styles.section}>
      <Text style={[styles.sectionTitle, { color: t.textLo }]}>{title}</Text>
      <GlassCard>{children}</GlassCard>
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
  const t = useTheme();
  return (
    <View style={styles.row}>
      <Text style={[styles.rowLabel, { color: t.textHi }]}>{label}</Text>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ true: brand.primary, false: t.track }}
      />
    </View>
  );
}

export function SettingsScreen({ navigation }: Props) {
  const t = useTheme();
  const settings = useHydrationStore(s => s.settings);
  const update = useHydrationStore(s => s.updateSettings);

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <IconButton accessibilityLabel="Back" size={40} onPress={() => navigation.goBack()}>
            <BackIcon size={18} color={t.textOnGlass} />
          </IconButton>
          <Text style={[styles.title, { color: t.textHi }]}>Settings</Text>
        </View>

        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <Section title="DAILY GOAL">
            <Stepper
              value={settings.goalMl}
              onChange={goalMl => update({ goalMl })}
              step={settings.unit === 'oz' ? Math.round(ozToMl(8)) : 100}
              min={settings.unit === 'oz' ? Math.round(ozToMl(24)) : 750}
              max={settings.unit === 'oz' ? Math.round(ozToMl(160)) : 5000}
              format={v => `${toDisplay(v, settings.unit)} ${unitLabel(settings.unit)}`}
            />
          </Section>

          <Section title="UNITS">
            <SegmentedControl<Unit>
              segments={[
                { value: 'oz', label: 'Ounces' },
                { value: 'ml', label: 'Milliliters' },
              ]}
              value={settings.unit}
              onChange={unit => update({ unit })}
            />
          </Section>

          <Section title="HYDRATION CUTOFF">
            <TimePicker
              value={settings.cutoffMinutes}
              onChange={cutoffMinutes => update({ cutoffMinutes })}
            />
            <Text style={[styles.note, { color: t.textLo }]}>Reminders stop after this time.</Text>
          </Section>

          <Section title="DEFAULT VESSEL">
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

          <Section title="REMINDERS">
            <ToggleRow
              label="Enable reminders"
              value={settings.remindersEnabled}
              onChange={remindersEnabled => update({ remindersEnabled })}
            />
            <View style={[styles.divider, { backgroundColor: t.stroke }]} />
            <Text style={[styles.rowLabel, { color: t.textHi }]}>Reminder spacing (minutes)</Text>
            <View style={styles.bounds}>
              <View style={styles.bound}>
                <Text style={[styles.boundLabel, { color: t.textLo }]}>Min</Text>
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
                <Text style={[styles.boundLabel, { color: t.textLo }]}>Max</Text>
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

          <Section title="CELEBRATION">
            <ToggleRow
              label="Sound on goal completion"
              value={settings.soundEnabled}
              onChange={soundEnabled => update({ soundEnabled })}
            />
          </Section>

          <Text style={[styles.footer, { color: t.textLo }]}>
            Hydrate Better · drink ahead, sleep easy
          </Text>
        </ScrollView>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  title: { ...typography.title, fontWeight: '800' },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  section: { marginBottom: spacing.xl },
  sectionTitle: {
    ...typography.caption,
    fontWeight: '800',
    letterSpacing: 1.4,
    marginBottom: spacing.sm,
    marginLeft: spacing.sm,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  rowLabel: { ...typography.body },
  divider: { height: StyleSheet.hairlineWidth * 2, marginVertical: spacing.md, opacity: 0.6 },
  note: { ...typography.caption, textAlign: 'center', marginTop: spacing.md },
  bounds: { flexDirection: 'row', gap: spacing.md, marginTop: spacing.md },
  bound: { flex: 1, alignItems: 'center' },
  boundLabel: { ...typography.caption, marginBottom: spacing.sm },
  footer: { ...typography.caption, textAlign: 'center', marginTop: spacing.md },
});
