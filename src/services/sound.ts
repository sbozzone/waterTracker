/**
 * Goal-completion audio. Plays a short bundled chime. Failures are swallowed —
 * audio is a delight, never a requirement.
 */

import SoundPlayer from 'react-native-sound-player';

export function playCelebration(): void {
  try {
    // Expects a bundled asset named 'celebration' (e.g. celebration.mp3 on
    // Android res/raw, celebration.mp3 in the iOS bundle).
    SoundPlayer.playSoundFile('celebration', 'mp3');
  } catch {
    // no-op
  }
}
