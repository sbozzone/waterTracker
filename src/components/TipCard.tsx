import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Tip } from '@/domain/tips';
import { spacing, typography } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';
import { GlassCard } from './glass';
import { BulbIcon } from './Icons';

interface Props {
  tip: Tip;
  onNext: () => void;
}

export function TipCard({ tip, onNext }: Props) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Next hydration tip"
      onPress={onNext}
      style={styles.press}>
      <GlassCard>
        <View style={styles.row}>
          <BulbIcon size={22} color={t.brand.accent} />
          <View style={styles.textWrap}>
            <Text style={[styles.title, { color: t.textHi }]}>{tip.title}</Text>
            <Text style={[styles.body, { color: t.textLo }]}>{tip.body}</Text>
          </View>
        </View>
        <Text style={[styles.hint, { color: t.brand.accent }]}>Tap for another</Text>
      </GlassCard>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  press: { width: '100%' },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  textWrap: { flex: 1 },
  title: { ...typography.subtitle, marginBottom: 4 },
  body: { ...typography.body, lineHeight: 22 },
  hint: { ...typography.caption, marginTop: spacing.sm, textAlign: 'right' },
});
