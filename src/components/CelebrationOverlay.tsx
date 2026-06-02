import React, { useEffect, useRef } from 'react';
import { Dimensions, Modal, StyleSheet, Text, View } from 'react-native';
import ConfettiCannon from 'react-native-confetti-cannon';
import { PrimaryButton } from './PrimaryButton';
import { colors, radius, shadow, spacing, typography } from '@/theme';
import { playCelebration } from '@/services/sound';

interface Props {
  visible: boolean;
  soundEnabled: boolean;
  onDismiss: () => void;
}

const { width } = Dimensions.get('window');

/** Goal-completion celebration: confetti + chime + warm message. */
export function CelebrationOverlay({ visible, soundEnabled, onDismiss }: Props) {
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
        {visible && (
          <ConfettiCannon
            count={140}
            origin={{ x: width / 2, y: 0 }}
            fadeOut
            autoStart
          />
        )}
        <View style={styles.card}>
          <Text style={styles.emoji}>🎉</Text>
          <Text style={styles.title}>Goal complete!</Text>
          <Text style={styles.body}>
            You hit your hydration goal — and you did it early. Your evening self
            is grateful. 🌊
          </Text>
          <PrimaryButton label="Nice!" onPress={onDismiss} style={styles.btn} />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10,42,58,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.xl,
    alignItems: 'center',
    width: '100%',
    ...shadow,
  },
  emoji: { fontSize: 56, marginBottom: spacing.sm },
  title: { ...typography.title, color: colors.textHi, marginBottom: spacing.sm },
  body: {
    ...typography.body,
    color: colors.textLo,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: spacing.lg,
  },
  btn: { width: '100%' },
});
