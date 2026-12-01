import { AudioPlayer } from "../audio-player";

export function VolumePopoverExample() {
  return (
    <div className="w-full max-w-2xl pt-28">
      {/* `volume="popover"`: the icon mutes on click, and the slider opens
          above it on hover or when focus reaches it. */}
      <AudioPlayer src="/audio/harvard-sentences.wav" volume="popover" />
    </div>
  );
}
