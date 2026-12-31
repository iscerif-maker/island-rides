// A short three-note chime, made with the Web Audio API, that tells drivers a new ride was requested.

let audioCtx: AudioContext | null = null;

const NOTES = [
  { frequency: 587.33, type: "triangle", start: 0, peak: 0.5, end: 0.6 },
  { frequency: 880.0, type: "sine", start: 0.15, peak: 0.6, end: 0.9 },
  { frequency: 1174.66, type: "sine", start: 0.35, peak: 0.5, end: 1.2 }
] as const;

export function playRideAlertChime() {
  if (typeof window === "undefined" || !("AudioContext" in window)) return;
  try {
    audioCtx ??= new AudioContext();
    if (audioCtx.state === "suspended") {
      void audioCtx.resume();
    }
    const now = audioCtx.currentTime;
    for (const note of NOTES) {
      const oscillator = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      oscillator.type = note.type;
      oscillator.frequency.setValueAtTime(note.frequency, now + note.start);
      gain.gain.setValueAtTime(0, now + note.start);
      gain.gain.linearRampToValueAtTime(note.peak, now + note.start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + note.end);
      oscillator.connect(gain);
      gain.connect(audioCtx.destination);
      oscillator.start(now + note.start);
      oscillator.stop(now + note.end);
    }
  } catch (err) {
    // Browsers block sound until the person has tapped the page once.
    console.warn("Ride alert chime could not play:", err);
  }
}
