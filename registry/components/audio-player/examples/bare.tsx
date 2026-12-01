import { AudioPlayer } from "../audio-player";

export function BareExample() {
  return (
    <div className="w-full max-w-md">
      {/* Transport, seek and time only: the device owns the volume and the
          speed stays at 1×. */}
      <AudioPlayer
        src="/audio/harvard-sentences.wav"
        waveform={false}
        speed={false}
        volume={false}
      />
    </div>
  );
}
