import { AudioPlayer } from "../audio-player";

export function PlainSeekBarExample() {
  return (
    <div className="w-full max-w-2xl">
      {/* `waveform={false}`: a line instead of the recording's shape, and no
          download to draw it. The choice for long files. */}
      <AudioPlayer src="/audio/harvard-sentences.wav" waveform={false} />
    </div>
  );
}
