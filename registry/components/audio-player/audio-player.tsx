"use client";

import { Slider as SliderPrimitive } from "@base-ui/react/slider";
import { Pause, Play, SkipBack, SkipForward, Volume1, Volume2, VolumeX } from "lucide-react";
import type { CSSProperties, PointerEvent, ReactNode, Ref } from "react";
import { useEffect, useImperativeHandle, useRef, useState, useSyncExternalStore } from "react";

import { cn } from "../../lib/cn";
import { NumberFlow } from "../number-flow/number-flow";

/** What another component can do to the player through its `ref`. */
export interface AudioPlayerHandle {
  /** Jumps to `seconds`. With `{ play: true }` playback starts from there, as a click on a transcript line expects. */
  seek: (seconds: number, options?: { play?: boolean }) => void;
  play: () => void;
  pause: () => void;
  toggle: () => void;
  /** The `<audio>` element itself, for anything the handle does not cover. */
  readonly element: HTMLAudioElement | null;
}

export interface AudioPlayerProps {
  /** A URL, or a `Blob` such as a recording or a synthesised reply. */
  src: string | Blob;
  ref?: Ref<AudioPlayerHandle>;
  /**
   * Start times, in seconds, of the parts of the recording: transcript
   * segments, chapters. The skip buttons step between them and the seek bar
   * marks where each begins. Without them the skip buttons move `skip` seconds.
   */
  markers?: readonly number[];
  /** Seconds the skip buttons move when there are no markers. */
  skip?: number;
  /**
   * Draws the seek bar as the recording's waveform. The player downloads and
   * decodes the file to find it, which suits clips and voice notes; for long
   * recordings pass precomputed `peaks` instead, or turn it off.
   */
  waveform?: boolean;
  /** The speed button, which steps through 1×, 1.25×, 1.5×, 2× and 0.75×. */
  speed?: boolean;
  /**
   * How volume is offered. `"slider"` puts a mute button and a slider in the
   * bar; `"popover"` keeps only the button, which mutes on click and shows a
   * slider above it on hover or focus; `false` leaves volume to the device.
   */
  volume?: "slider" | "popover" | false;
  /** Loudness, 0–1, evenly spaced across the recording — as `audiowaveform` or a server job produces. */
  peaks?: readonly number[];
  /** Fires as playback moves, every frame while playing, in seconds. */
  onTimeUpdate?: (seconds: number) => void;
  onPlayingChange?: (playing: boolean) => void;
  "aria-label"?: string;
  className?: string;
}

const rates = [1, 1.25, 1.5, 2, 0.75] as const;

/** How finely a decoded recording is measured. Bars are resampled from this to fit the width. */
const RESOLUTION = 1024;

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const whole = Math.floor(seconds);
  const h = Math.floor(whole / 3600);
  const m = Math.floor((whole % 3600) / 60);
  const s = String(whole % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

function isSeekable(element: HTMLMediaElement, seconds: number) {
  const ranges = element.seekable;
  for (let index = 0; index < ranges.length; index++) {
    if (seconds >= ranges.start(index) && seconds <= ranges.end(index)) return true;
  }
  return false;
}

function jump(element: HTMLMediaElement, seconds: number, play: boolean) {
  element.currentTime = seconds;
  if (play) void element.play();
}

const motionQuery = "(prefers-reduced-motion: reduce)";
function subscribeMotion(change: () => void) {
  const query = matchMedia(motionQuery);
  query.addEventListener("change", change);
  return () => query.removeEventListener("change", change);
}

/**
 * The recording's loudness envelope: `undefined` while it is being worked
 * out, `null` if it cannot be (a cross-origin file without CORS, a codec the
 * browser cannot decode), in which case the seek bar falls back to a line.
 */
function usePeaks(src: string | Blob, enabled: boolean, given?: readonly number[]) {
  const [decoded, setDecoded] = useState<{ src: string | Blob; peaks: number[] | null }>();

  useEffect(() => {
    if (!enabled || given) return;
    let cancelled = false;
    void (async () => {
      try {
        const bytes =
          typeof src === "string"
            ? await (await fetch(src)).arrayBuffer()
            : await src.arrayBuffer();
        // An offline context decodes without asking for the audio device, so
        // no autoplay policy applies and nothing is heard.
        const buffer = await new OfflineAudioContext(1, 1, 44_100).decodeAudioData(bytes);
        const data = buffer.getChannelData(0);
        const size = data.length / RESOLUTION;
        // Sampling a bucket rather than reading all of it keeps an hour of
        // 48 kHz audio to a few million reads.
        const stride = Math.max(1, Math.floor(size / 200));
        const peaks = Array.from({ length: RESOLUTION }, (_, bucket) => {
          let peak = 0;
          for (let at = Math.floor(bucket * size); at < (bucket + 1) * size; at += stride) {
            peak = Math.max(peak, Math.abs(data[at] ?? 0));
          }
          return peak;
        });
        const loudest = Math.max(...peaks) || 1;
        // The square root lifts quiet speech, so pauses read as pauses and not as nothing.
        if (!cancelled) setDecoded({ src, peaks: peaks.map((peak) => Math.sqrt(peak / loudest)) });
      } catch {
        if (!cancelled) setDecoded({ src, peaks: null });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [src, enabled, given]);

  if (!enabled) return null;
  if (given) return given;
  return decoded?.src === src ? decoded.peaks : undefined;
}

/** Loudest point in each of `count` equal slices: bars that keep their transients at any width. */
function resample(peaks: readonly number[], count: number) {
  return Array.from({ length: count }, (_, bar) => {
    const from = Math.floor((bar * peaks.length) / count);
    const to = Math.max(from + 1, Math.floor(((bar + 1) * peaks.length) / count));
    let peak = 0;
    for (let at = from; at < to; at++) peak = Math.max(peak, peaks[at] ?? 0);
    return peak;
  });
}

function levelAt(peaks: readonly number[] | null | undefined, fraction: number) {
  if (!peaks?.length) return 0;
  return peaks[Math.min(peaks.length - 1, Math.floor(fraction * peaks.length))] ?? 0;
}

const iconButton =
  "grid size-8 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground outline-none hover:bg-ghost-hover hover:text-foreground active:bg-ghost-active focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent";

const thumb =
  "size-3 rounded-full border border-primary bg-card shadow-sm outline-none transition-[scale,box-shadow] duration-fast hover:scale-125 focus-visible:ring-4 focus-visible:ring-brand-subtle data-[dragging]:scale-125 data-[dragging]:ring-4 data-[dragging]:ring-brand-subtle";

function Track({ children }: { children?: ReactNode }) {
  return (
    <SliderPrimitive.Control className="flex h-5 w-full touch-none items-center select-none data-[disabled]:opacity-50">
      <SliderPrimitive.Track className="relative h-1 w-full rounded-full bg-muted well">
        {children}
      </SliderPrimitive.Track>
    </SliderPrimitive.Control>
  );
}

/** Shows the left `fraction` of a layer, for the played and hovered parts of the waveform. */
function clip(fraction: number): CSSProperties {
  return { clipPath: `inset(0 ${(1 - fraction) * 100}% 0 0)` };
}

/** One layer of bars. The waveform is three of these stacked, each clipped to a different width. */
function Bars({
  heights,
  loading,
  className,
  style,
}: {
  heights: readonly number[];
  loading: boolean;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <span
      aria-hidden
      className={cn("absolute inset-0 flex items-center gap-px", className)}
      style={style}
    >
      {heights.map((height, index) => (
        <span
          key={index}
          className={cn(
            "min-w-px flex-1 origin-center rounded-full bg-current",
            // Arriving peaks grow out of the centre line left to right, the
            // way the recording itself unfolds; until then the line breathes.
            loading ? "animate-pulse-soft" : "animate-grow-y",
          )}
          style={{
            height: `${Math.max(10, (loading ? 0.12 : height) * 100)}%`,
            animationDelay: loading ? undefined : `${Math.min(index * 5, 600)}ms`,
          }}
        />
      ))}
    </span>
  );
}

/**
 * The seek bar drawn as the recording: what has played in the accent, where
 * the pointer would land in a tint of it, and a playhead you can grab or
 * focus. Base UI still owns the slider, so dragging, arrow keys and the
 * screen-reader value are the same as any other Forme slider.
 */
function WaveformScrubber({
  peaks,
  time,
  duration,
  markers,
  onSeek,
}: {
  peaks: readonly number[] | undefined;
  time: number;
  duration: number;
  markers: readonly number[] | null;
  onSeek: (seconds: number) => void;
}) {
  const control = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const [lastHover, setLastHover] = useState(0);

  useEffect(() => {
    const element = control.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry?.contentRect.width ?? 0));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  // A bar and a one-pixel gap every four pixels: dense enough to read as a
  // waveform, coarse enough that each bar is still a bar.
  const count = Math.max(16, Math.min(220, Math.floor(width / 4)));
  const heights = peaks ? resample(peaks, count) : Array.from({ length: count }, () => 0);
  const progress = duration ? Math.min(1, time / duration) : 0;

  function track(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const fraction = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    setHover(fraction);
    setLastHover(fraction);
  }

  return (
    <SliderPrimitive.Root
      value={Math.min(time, duration)}
      min={0}
      max={duration || 1}
      step={0.1}
      largeStep={5}
      disabled={!duration}
      onValueChange={onSeek}
      className="mx-1.5 min-w-20 flex-1 sm:mx-2"
    >
      <SliderPrimitive.Control
        ref={control}
        onPointerMove={track}
        onPointerLeave={() => setHover(null)}
        className="group/scrub relative flex h-9 w-full cursor-pointer touch-none items-center select-none data-[disabled]:cursor-default"
      >
        <SliderPrimitive.Track className="relative h-full w-full">
          <Bars heights={heights} loading={!peaks} className="text-muted-foreground/30" />
          {peaks ? (
            <>
              <Bars
                heights={heights}
                loading={false}
                className="text-primary/30"
                style={clip(hover ?? 0)}
              />
              <Bars
                heights={heights}
                loading={false}
                className="text-primary"
                style={clip(progress)}
              />
            </>
          ) : null}
          {duration && markers
            ? markers
                .filter((start) => start > 0 && start < duration)
                .map((start) => (
                  <span
                    key={start}
                    aria-hidden
                    className="absolute -bottom-0.5 size-1 -translate-x-1/2 rounded-full bg-muted-foreground/50"
                    style={{ left: `${(start / duration) * 100}%` }}
                  />
                ))
            : null}
          <SliderPrimitive.Thumb
            getAriaLabel={() => "Seek"}
            getAriaValueText={(_, value) => `${formatTime(value)} of ${formatTime(duration)}`}
            className="h-7 w-0.5 rounded-full bg-primary outline-none transition-[width,height] duration-fast ease-standard group-hover/scrub:h-9 focus-visible:w-1 focus-visible:ring-4 focus-visible:ring-brand-subtle data-[dragging]:h-9 data-[dragging]:w-1"
          />
        </SliderPrimitive.Track>

        {/* The time under the pointer. Kept mounted so it can leave as well as arrive. */}
        <span
          aria-hidden
          data-shown={hover !== null && duration > 0}
          className={cn(
            "pointer-events-none absolute bottom-full mb-1.5 -translate-x-1/2 rounded-md floating px-1.5 py-0.5 text-caption-1-medium text-foreground tnum",
            "origin-bottom transition-[opacity,scale,filter] duration-fast ease-entrance",
            "data-[shown=false]:scale-90 data-[shown=false]:opacity-0 data-[shown=false]:blur-[2px] data-[shown=false]:ease-exit",
          )}
          style={{ left: `${(hover ?? lastHover) * 100}%` }}
        >
          {formatTime((hover ?? lastHover) * duration)}
        </span>
      </SliderPrimitive.Control>
    </SliderPrimitive.Root>
  );
}

/**
 * A transport bar for one recording: back, play, forward, the recording's own
 * waveform to scrub, the time, volume and speed. It owns its `<audio>` element
 * and hands a small handle to its `ref`, so a transcript, a chapter list or a
 * keyboard shortcut can seek and play it without lifting any state — and
 * `onTimeUpdate` tells them where playback is.
 */
export function AudioPlayer({
  src,
  ref,
  markers,
  skip = 10,
  waveform = true,
  speed = true,
  volume: volumeMode = "slider",
  peaks: givenPeaks,
  onTimeUpdate,
  onPlayingChange,
  "aria-label": ariaLabel = "Audio player",
  className,
}: AudioPlayerProps) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(1);
  const [muted, setMuted] = useState(false);
  const [rate, setRate] = useState<(typeof rates)[number]>(1);
  // Icons swap with a turn once someone has used the player, not on page load.
  const [touched, setTouched] = useState(false);
  const peaks = usePeaks(src, waveform, givenPeaks);
  const reducedMotion = useSyncExternalStore(
    subscribeMotion,
    () => matchMedia(motionQuery).matches,
    () => true,
  );

  // Set on the element rather than held in state: the URL is created and
  // revoked by the same effect run, so a strict-mode remount cannot leave the
  // player pointing at a URL that has already been released.
  const pending = useRef<{ seconds: number; play: boolean } | null>(null);
  // A whole-file copy of a URL source, made only if the server cannot seek. See `seek`.
  const copy = useRef<string | null>(null);
  const source = useRef(src);

  useEffect(() => {
    const element = audio.current;
    if (!element) return;
    source.current = src;
    pending.current = null;
    const release = () => {
      if (copy.current) URL.revokeObjectURL(copy.current);
      copy.current = null;
    };
    if (typeof src === "string") {
      element.src = src;
      return release;
    }
    const url = URL.createObjectURL(src);
    element.src = url;
    return () => {
      URL.revokeObjectURL(url);
      release();
    };
  }, [src]);

  // `timeupdate` fires about four times a second, which is a visibly stepping
  // seek bar and a transcript that lags the voice. While playing, read the
  // clock every frame instead.
  const report = useRef(onTimeUpdate);
  useEffect(() => {
    report.current = onTimeUpdate;
  }, [onTimeUpdate]);
  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    const tick = () => {
      const seconds = audio.current?.currentTime ?? 0;
      setTime(seconds);
      report.current?.(seconds);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  function seek(seconds: number, options?: { play?: boolean }) {
    const element = audio.current;
    if (!element) return;
    const limit = Number.isFinite(element.duration) ? element.duration : seconds;
    const next = Math.max(0, Math.min(limit, seconds));
    const play = Boolean(options?.play);
    setTime(next);
    report.current?.(next);

    // Before its metadata has loaded the element cannot seek, and setting
    // `currentTime` then is silently lost. Hold the request until it can.
    if (element.readyState < HTMLMediaElement.HAVE_METADATA) {
      pending.current = { seconds: next, play };
      return;
    }
    const requested = source.current;
    if (next === 0 || isSeekable(element, next) || typeof requested !== "string" || copy.current) {
      jump(element, next, play);
      return;
    }
    // The server ignored the byte-range request (a 200 where a 206 was
    // needed), so the browser can only play from the start and quietly
    // resets every seek to zero. Fetch the file once and play it from
    // memory, where every position is seekable.
    pending.current = { seconds: next, play };
    void playFromMemory(element, requested, next, play);
  }

  async function playFromMemory(
    element: HTMLAudioElement,
    url: string,
    seconds: number,
    play: boolean,
  ) {
    try {
      const blob = await (await fetch(url)).blob();
      if (source.current !== url || copy.current) return;
      copy.current = URL.createObjectURL(blob);
      // `loadedmetadata` on the copy applies the pending seek.
      element.src = copy.current;
    } catch {
      pending.current = null;
      jump(element, seconds, play);
    }
  }

  function toggle() {
    const element = audio.current;
    if (!element) return;
    setTouched(true);
    if (element.paused) void element.play();
    else element.pause();
  }

  useImperativeHandle(ref, () => ({
    seek,
    play: () => void audio.current?.play(),
    pause: () => audio.current?.pause(),
    toggle,
    get element() {
      return audio.current;
    },
  }));

  const sorted = markers ? [...markers].toSorted((a, b) => a - b) : null;
  // Within the first second of a part, "back" means the part before it — the
  // way every music player treats its previous button.
  const previous = sorted ? (sorted.findLast((start) => start < time - 1) ?? 0) : time - skip;
  const next = sorted ? sorted.find((start) => start > time + 0.05) : time + skip;

  function changeVolume(value: number) {
    const element = audio.current;
    if (element) {
      element.volume = value;
      element.muted = value === 0;
    }
    setTouched(true);
    setVolume(value);
    setMuted(value === 0);
  }

  function toggleMute() {
    const element = audio.current;
    const nextMuted = !muted;
    // Unmuting at zero volume would be silent, so it brings the level back up.
    if (!nextMuted && volume === 0) changeVolume(0.6);
    else if (element) element.muted = nextMuted;
    setTouched(true);
    setMuted(nextMuted);
  }

  function cycleRate() {
    const nextRate = rates[(rates.indexOf(rate) + 1) % rates.length]!;
    if (audio.current) {
      audio.current.playbackRate = nextRate;
      // Loading a new source resets the rate to this, so set both.
      audio.current.defaultPlaybackRate = nextRate;
    }
    setRate(nextRate);
  }

  const readDuration = (element: HTMLAudioElement) => {
    if (Number.isFinite(element.duration)) setDuration(element.duration);
  };

  const setPlayingState = (value: boolean) => {
    setPlaying(value);
    onPlayingChange?.(value);
  };

  const level = muted ? 0 : volume;
  const volumeIcon = level === 0 ? "off" : level < 0.5 ? "low" : "high";
  const VolumeIcon = { off: VolumeX, low: Volume1, high: Volume2 }[volumeIcon];
  const swap = touched ? "animate-icon-swap" : undefined;
  const muteButton = (
    <button
      type="button"
      onClick={toggleMute}
      aria-label={muted || volume === 0 ? "Unmute" : "Mute"}
      aria-pressed={muted || volume === 0}
      className={iconButton}
    >
      <VolumeIcon key={volumeIcon} aria-hidden className={cn("size-4", swap)} />
    </button>
  );
  // The play button swells with the recording's loudness at the playhead, so
  // the one filled control on the bar is also the one that shows it is alive.
  const pulse = playing && !reducedMotion ? levelAt(peaks, duration ? time / duration : 0) : 0;
  const whole = Math.floor(time);

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-slot="audio-player"
      data-playing={playing || undefined}
      className={cn(
        "flex w-full items-center gap-1 rounded-xl border border-border bg-card p-1.5 lit edge sm:gap-1.5 sm:px-3",
        className,
      )}
    >
      {/* Captions for speech are a transcript, which belongs beside the player
          (see `Transcript`) rather than in a <track> the player cannot show. */}
      {/* oxlint-disable-next-line jsx-a11y/media-has-caption */}
      <audio
        ref={audio}
        preload="metadata"
        onPlay={() => setPlayingState(true)}
        onPause={() => setPlayingState(false)}
        onEnded={() => setPlayingState(false)}
        onLoadedMetadata={(event) => {
          readDuration(event.currentTarget);
          const request = pending.current;
          pending.current = null;
          if (request) jump(event.currentTarget, request.seconds, request.play);
        }}
        onDurationChange={(event) => readDuration(event.currentTarget)}
        onTimeUpdate={(event) => {
          setTime(event.currentTarget.currentTime);
          report.current?.(event.currentTarget.currentTime);
        }}
      />

      <button
        type="button"
        onClick={() => seek(previous)}
        disabled={!duration}
        aria-label={sorted ? "Previous part" : `Back ${skip} seconds`}
        className={iconButton}
      >
        <SkipBack aria-hidden className="size-4" />
      </button>
      <span className="relative grid shrink-0 place-items-center">
        <span
          aria-hidden
          className="absolute inset-0 rounded-full bg-primary/20 transition-[scale,opacity] duration-fast ease-standard"
          style={{ scale: `${1 + pulse * 0.45}`, opacity: playing ? 1 : 0 }}
        />
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pause" : "Play"}
          className="relative grid size-9 cursor-pointer place-items-center rounded-full bg-button-primary text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          {playing ? (
            <Pause key="pause" aria-hidden className={cn("size-4 fill-current", swap)} />
          ) : (
            <Play
              key="play"
              aria-hidden
              className={cn("size-4 translate-x-px fill-current", swap)}
            />
          )}
        </button>
      </span>
      <button
        type="button"
        onClick={() => next !== undefined && seek(next)}
        disabled={!duration || next === undefined || next >= duration}
        aria-label={sorted ? "Next part" : `Forward ${skip} seconds`}
        className={iconButton}
      >
        <SkipForward aria-hidden className="size-4" />
      </button>

      {peaks === null ? (
        <SliderPrimitive.Root
          value={Math.min(time, duration)}
          min={0}
          max={duration || 1}
          step={0.1}
          largeStep={5}
          disabled={!duration}
          onValueChange={(value) => seek(value)}
          className="mx-1.5 min-w-16 flex-1 sm:mx-2"
        >
          <Track>
            <SliderPrimitive.Indicator className="rounded-full bg-meter" />
            {duration && sorted
              ? sorted
                  .filter((start) => start > 0 && start < duration)
                  .map((start) => (
                    // A notch cut in the track where each part begins.
                    <span
                      key={start}
                      aria-hidden
                      className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-card"
                      style={{ left: `${(start / duration) * 100}%` }}
                    />
                  ))
              : null}
            <SliderPrimitive.Thumb
              getAriaLabel={() => "Seek"}
              getAriaValueText={(_, value) => `${formatTime(value)} of ${formatTime(duration)}`}
              className={thumb}
            />
          </Track>
        </SliderPrimitive.Root>
      ) : (
        <WaveformScrubber
          peaks={peaks}
          time={time}
          duration={duration}
          markers={sorted}
          onSeek={(value) => seek(value)}
        />
      )}

      <span className="flex shrink-0 items-baseline text-caption-1-medium whitespace-nowrap text-muted-foreground tnum">
        {/* Rolling digits for the clock; past an hour it is plain text, where a roll would only add noise. */}
        {time < 3600 ? (
          <span className="text-foreground">
            <NumberFlow value={Math.floor(whole / 60)} />:
            <NumberFlow value={whole % 60} format={{ minimumIntegerDigits: 2 }} />
          </span>
        ) : (
          <span className="text-foreground">{formatTime(time)}</span>
        )}
        <span className="hidden min-[420px]:inline">&nbsp;/ {formatTime(duration)}</span>
      </span>

      {volumeMode === "slider" ? (
        <div className="flex shrink-0 items-center gap-1">
          {muteButton}
          {/* Phones set the volume with their own buttons, and iOS ignores an
              element's volume altogether, so the slider is for wider screens. */}
          <SliderPrimitive.Root
            value={level}
            min={0}
            max={1}
            step={0.05}
            onValueChange={changeVolume}
            className="hidden w-16 sm:block"
          >
            <Track>
              <SliderPrimitive.Indicator className="rounded-full bg-meter" />
              <SliderPrimitive.Thumb
                getAriaLabel={() => "Volume"}
                getAriaValueText={(_, value) => `${Math.round(value * 100)}%`}
                className={thumb}
              />
            </Track>
          </SliderPrimitive.Root>
        </div>
      ) : volumeMode === "popover" ? (
        // The slider waits above the button and shows while the pointer or
        // focus is anywhere in this group, so Tab goes from the button straight
        // into it. The panel's padding is the bridge the pointer crosses on
        // its way up, so the panel does not close under it.
        <div className="group/volume relative shrink-0">
          {muteButton}
          <div
            className={cn(
              "absolute bottom-full left-1/2 z-20 -translate-x-1/2 pb-2",
              "invisible origin-bottom scale-95 opacity-0 transition-[opacity,scale,visibility] duration-fast ease-exit",
              "group-focus-within/volume:visible group-focus-within/volume:scale-100 group-focus-within/volume:opacity-100 group-focus-within/volume:duration-standard group-focus-within/volume:ease-entrance",
              "pointer-fine:group-hover/volume:visible pointer-fine:group-hover/volume:scale-100 pointer-fine:group-hover/volume:opacity-100 pointer-fine:group-hover/volume:duration-standard pointer-fine:group-hover/volume:ease-entrance",
            )}
          >
            <div className="flex flex-col items-center gap-2 rounded-xl floating px-2 pt-3 pb-2">
              <SliderPrimitive.Root
                value={level}
                min={0}
                max={1}
                step={0.05}
                orientation="vertical"
                onValueChange={changeVolume}
              >
                <SliderPrimitive.Control className="flex h-24 w-5 touch-none justify-center select-none">
                  <SliderPrimitive.Track className="relative h-full w-1 rounded-full bg-muted well">
                    <SliderPrimitive.Indicator className="w-full rounded-full bg-meter" />
                    <SliderPrimitive.Thumb
                      getAriaLabel={() => "Volume"}
                      getAriaValueText={(_, value) => `${Math.round(value * 100)}%`}
                      className={thumb}
                    />
                  </SliderPrimitive.Track>
                </SliderPrimitive.Control>
              </SliderPrimitive.Root>
              <span className="text-caption-2-medium text-muted-foreground tnum">
                {Math.round(level * 100)}%
              </span>
            </div>
          </div>
        </div>
      ) : null}

      {speed ? (
        <button
          type="button"
          onClick={cycleRate}
          aria-label={`Playback speed, ${rate}×`}
          className="inline-flex h-7 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-md px-1.5 text-caption-1-semibold text-muted-foreground outline-none tnum hover:bg-ghost-hover hover:text-foreground active:bg-ghost-active focus-visible:ring-2 focus-visible:ring-ring"
        >
          <span className="inline-flex items-baseline">
            <NumberFlow value={rate} format={{ maximumFractionDigits: 2 }} aria-hidden />×
          </span>
        </button>
      ) : null}
    </div>
  );
}
