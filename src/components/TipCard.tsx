import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Tip } from '@/domain/tips';
import { colors, radius, shadow, spacing, typography } from '@/theme';

interface Props {
  tip: Tip;
  onNext: () => void;
}

export function TipCard({ tip, onNext }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Next hydration tip"
      onPress={onNext}
      style={styles.card}>
      <View style={styles.row}>
        <Text style={styles.emoji}>💡</Text>
        <View style={styles.textWrap}>
          <Text style={styles.title}>{tip.title}</Text>
          <Text style={styles.body}>{tip.body}</Text>
        </View>
      </View>
      <Text style={styles.hint}>Tap for another</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    width: '100%',
    ...shadow,
  },
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  emoji: { fontSize: 22, marginRight: spacing.md },
  textWrap: { flex: 1 },
  title: { ...typography.subtitle, color: colors.textHi, marginBottom: 4 },
  body: { ...typography.body, color: colors.textLo, lineHeight: 22 },
  hint: { ...typography.caption, color: colors.accent, marginTop: spacing.sm, textAlign: 'right' },
});
