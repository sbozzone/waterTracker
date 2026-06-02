# Sound assets

Place `celebration.mp3` in this folder for Android. It is played on goal
completion via `react-native-sound-player` (`SoundPlayer.playSoundFile('celebration', 'mp3')`).

For iOS, add the same `celebration.mp3` to the Xcode project (drag it into the
app target so it is copied into the app bundle).

The app degrades gracefully if the file is missing — playback errors are caught
and ignored, so the celebration still shows confetti and a message.
