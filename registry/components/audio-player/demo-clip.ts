/**
 * A synthesised clip for the audio demos, so they play real sound without
 * shipping a recording. Each span becomes a soft, voice-pitched hum with a
 * gliding pitch, which is enough for a player, a transcript or a meter to have
 * something honest to follow. Demo-only: nothing in a component imports it.
 */
export interface ClipSpan {
  start: number;
  end: number;
}

const RATE = 22050;

export function synthClip(spans: readonly ClipSpan[], duration: number): Blob {
  const samples = new Float32Array(Math.ceil(duration * RATE));
  spans.forEach((span, index) => {
    const from = Math.floor(span.start * RATE);
    const to = Math.min(samples.length, Math.floor(span.end * RATE));
    const length = Math.max(1, to - from);
    const pitch = 150 + ((index * 37) % 90);
    let phase = 0;
    for (let i = 0; i < length; i++) {
      const progress = i / length;
      const frequency = pitch * (1 + 0.12 * Math.sin(progress * Math.PI));
      phase += (2 * Math.PI * frequency) / RATE;
      const envelope = Math.sin(progress * Math.PI) ** 0.6;
      samples[from + i] =
        0.22 *
        envelope *
        (Math.sin(phase) + 0.4 * Math.sin(2 * phase) + 0.15 * Math.sin(3 * phase));
    }
  });
  return encodeWav(samples);
}

/** 16-bit mono PCM in a RIFF header: the smallest thing every browser plays. */
function encodeWav(samples: Float32Array): Blob {
  const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
  const write = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };
  write(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
  write(8, "WAVE");
  write(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((sample, i) => {
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, sample)) * 0x7fff, true);
  });
  return new Blob([view], { type: "audio/wav" });
}
