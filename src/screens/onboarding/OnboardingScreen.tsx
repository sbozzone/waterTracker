import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { RootStackParamList } from '@/navigation/types';
import type { Settings, Unit, Vessel } from '@/domain/types';
import { DEFAULT_SETTINGS, GOAL_OZ_PRESETS } from '@/data/defaults';
import { VESSEL_PRESETS } from '@/data/vessels';
import { formatMinuteOfDay } from '@/domain/time';
import { formatVolume, ozToMl, toDisplay, unitLabel } from '@/domain/units';
import { useHydrationStore } from '@/store/useHydrationStore';
import { requestNotificationPermission } from '@/services/permissions';
import { Stepper } from '@/components/Stepper';
import { TimePicker } from '@/components/TimePicker';
import { SegmentedControl } from '@/components/SegmentedControl';
import { PrimaryButton } from '@/components/PrimaryButton';
import { ScreenBackground } from '@/components/ScreenBackground';
import { brand } from '@/theme/phases';
import { radius, spacing, typography } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;

const STEPS = 3;

export function OnboardingScreen({ navigation }: Props) {
  const t = useTheme();
  const complete = useHydrationStore(s => s.completeOnboarding);
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState<Settings>(DEFAULT_SETTINGS);
  const [saving, setSaving] = useState(false);

  const setUnit = (unit: Unit) => setDraft(d => ({ ...d, unit }));
  const setGoal = (goalMl: number) => setDraft(d => ({ ...d, goalMl }));
  const setCutoff = (cutoffMinutes: number) => setDraft(d => ({ ...d, cutoffMinutes }));
  const setVessel = (defaultVessel: Vessel) => setDraft(d => ({ ...d, defaultVessel }));

  const next = () => setStep(s => Math.min(STEPS - 1, s + 1));
  const back = () => setStep(s => Math.max(0, s - 1));

  const finish = async () => {
    setSaving(true);
    await complete(draft);
    await requestNotificationPermission();
    navigation.replace('Home');
  };

  return (
    <ScreenBackground>
      <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
        <View style={styles.dots}>
          {Array.from({ length: STEPS }).map((_, i) => (
            <View
              key={i}
              style={[
                styles.dot,
                { backgroundColor: t.track },
                i === step && { backgroundColor: brand.primary, width: 24 },
              ]}
            />
          ))}
        </View>

        <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
          {step === 0 && (
            <View style={styles.stepWrap}>
              <Text style={[styles.title, { color: t.textHi }]}>Your daily goal</Text>
              <Text style={[styles.subtitle, { color: t.textLo }]}>
                How much water do you want to drink each day?
              </Text>

              <View style={styles.unitToggle}>
                <SegmentedControl<Unit>
                  segments={[
                    { value: 'oz', label: 'oz' },
                    { value: 'ml', label: 'ml' },
                  ]}
                  value={draft.unit}
                  onChange={setUnit}
                />
              </View>

              <Stepper
                value={draft.goalMl}
                onChange={setGoal}
                step={draft.unit === 'oz' ? Math.round(ozToMl(8)) : 100}
                min={draft.unit === 'oz' ? Math.round(ozToMl(24)) : 750}
                max={draft.unit === 'oz' ? Math.round(ozToMl(160)) : 5000}
                format={v => `${toDisplay(v, draft.unit)} ${unitLabel(draft.unit)}`}
              />

              <View style={styles.presetRow}>
                {GOAL_OZ_PRESETS.map(oz => (
                  <Pressable
                    key={oz}
                    onPress={() => setGoal(Math.round(ozToMl(oz)))}
                    style={[styles.preset, { backgroundColor: t.surface, borderColor: t.stroke }]}>
                    <Text style={[styles.presetText, { color: t.textOnGlass }]}>
                      {draft.unit === 'oz' ? `${oz} oz` : `${Math.round(ozToMl(oz))} ml`}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          )}

          {step === 1 && (
            <View style={styles.stepWrap}>
              <Text style={[styles.title, { color: t.textHi }]}>Hydration cutoff</Text>
              <Text style={[styles.subtitle, { color: t.textLo }]}>
                We'll help you reach your goal before this time, then ease off so
                you sleep better. Reminders stop after {formatMinuteOfDay(draft.cutoffMinutes)}.
              </Text>
              <View style={styles.spacer} />
              <TimePicker value={draft.cutoffMinutes} onChange={setCutoff} />
              <Text style={[styles.hint, { color: t.textLo }]}>
                Front-loading your water earlier means fewer nighttime trips.
              </Text>
            </View>
          )}

          {step === 2 && (
            <View style={styles.stepWrap}>
              <Text style={[styles.title, { color: t.textHi }]}>Your go-to cup</Text>
              <Text style={[styles.subtitle, { color: t.textLo }]}>
                Pick your default vessel for one-tap logging. You can change it
                anytime.
              </Text>
              <View style={styles.spacer} />
              <SegmentedControl<string>
                segments={VESSEL_PRESETS.map(v => ({
                  value: v.id,
                  label: v.label,
                  sub: formatVolume(v.volumeMl, draft.unit),
                }))}
                value={draft.defaultVessel.id}
                onChange={id =>
                  setVessel(VESSEL_PRESETS.find(v => v.id === id) ?? VESSEL_PRESETS[0])
                }
              />
            </View>
          )}
        </ScrollView>

        <View style={styles.footer}>
          {step > 0 && (
            <PrimaryButton label="Back" variant="ghost" onPress={back} style={styles.footerBtn} />
          )}
          {step < STEPS - 1 ? (
            <PrimaryButton label="Continue" onPress={next} style={styles.footerBtn} />
          ) : (
            <PrimaryButton
              label="Start hydrating"
              onPress={finish}
              loading={saving}
              style={styles.footerBtn}
            />
          )}
        </View>
      </SafeAreaView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.lg,
  },
  dot: { width: 8, height: 8, borderRadius: 4 },
  body: { flexGrow: 1, padding: spacing.xl, justifyContent: 'center' },
  stepWrap: { alignItems: 'center' },
  title: { ...typography.title, textAlign: 'center', fontWeight: '800' },
  subtitle: {
    ...typography.body,
    textAlign: 'center',
    marginTop: spacing.sm,
    lineHeight: 22,
  },
  unitToggle: { width: 200, marginVertical: spacing.xl },
  spacer: { height: spacing.xl },
  presetRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: spacing.sm,
    marginTop: spacing.xl,
  },
  preset: {
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth * 2,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  presetText: { ...typography.caption, fontWeight: '800' },
  hint: { ...typography.caption, textAlign: 'center', marginTop: spacing.xl },
  footer: { flexDirection: 'row', gap: spacing.md, padding: spacing.xl },
  footerBtn: { flex: 1 },
});
