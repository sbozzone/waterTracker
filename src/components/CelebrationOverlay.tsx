import React, { useEffect, useRef } from 'react';
import { Dimensions, Modal, StyleSheet, Text, View } from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { PrimaryButton } from './PrimaryButton';
import { GlassCard } from './glass';
import { TrophyIcon } from './Icons';
import { spacing, typography } from '@/theme';
import { useTheme } from '@/theme/ThemeContext';
import { playCelebration } from '@/services/sound';

interface Props {
  visible: boolean;
  soundEnabled: boolean;
  onDismiss: () => void;
}

const { width } = Dimensions.get('window');

/** Goal-completion celebration: confetti + chime + warm glass message. */
export function CelebrationOverlay({ visible, soundEnabled, onDismiss }: Props) {
  const t = useTheme();
  const played = useRef(false);

  useEffect(() => {
    if (visible && !played.current) {
      played.current = true;
      if (soundEnabled) {
        playCelebration();
      }
    }
    if (!visible) {
      played.current = false;
    }
  }, [visible, soundEnabled]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onDismiss}>
      <View style={styles.backdrop}>
        {visible && !t.reduceMotion && (
          <ConfettiCannon count={140} origin={{ x: width / 2, y: 0 }} fadeOut autoStart />
        )}
        <GlassCard strong style={styles.card}>
          <View style={styles.badge}>
            <TrophyIcon size={34} color="#fff" />
          </View>
          <Text style={[styles.title, { color: t.textHi }]}>Goal complete!</Text>
          <Text style={[styles.body, { color: t.textLo }]}>
            You hit your hydration goal — and you did it early. Your evening self
            is grateful.
          </Text>
          <PrimaryButton label="Nice!" onPress={onDismiss} style={styles.btn} />
        </GlassCard>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(6,16,38,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: { alignItems: 'center', width: '100%' },
  badge: {
    width: 72,
    height: 72,
    borderRadius: 24,
    backgroundColor: '#2f9bf2',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  title: { ...typography.title, marginBottom: spacing.sm },
  body: {
    ...typography.body,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  btn: { width: '100%' },
});
