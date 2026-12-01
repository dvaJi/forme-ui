"use client";

import { Mic } from "lucide-react";
import { useCallback, useEffect, useId, useState, useSyncExternalStore } from "react";

import { cn } from "../../lib/cn";
import { Button } from "../button/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../select/select";

export interface MicSelectorProps {
  /** The chosen `deviceId`, for `getUserMedia({ audio: { deviceId: { exact: value } } })`. */
  value?: string | null;
  onValueChange?: (deviceId: string) => void;
  label?: string;
  className?: string;
}

interface Microphone {
  deviceId: string;
  label: string;
}

type Access = "unknown" | "requesting" | "granted" | "denied";

const subscribeNever = () => () => {};
// The server cannot know, so it assumes support; an insecure origin, where
// `mediaDevices` is missing, then shows the message once hydrated.
const canList = () => Boolean(navigator.mediaDevices?.enumerateDevices);
const assumeSupported = () => true;

/**
 * A microphone picker that handles the part people forget: until the page
 * has permission the browser lists devices without names, so this asks once —
 * releasing the microphone straight after — and then names them. The list
 * stays current as headsets come and go.
 */
export function MicSelector({
  value = null,
  onValueChange,
  label = "Microphone",
  className,
}: MicSelectorProps) {
  const labelId = useId();
  const [microphones, setMicrophones] = useState<Microphone[]>([]);
  const [access, setAccess] = useState<Access>("unknown");
  const supported = useSyncExternalStore(subscribeNever, canList, assumeSupported);

  const apply = useCallback((devices: MediaDeviceInfo[]) => {
    const inputs = devices.filter((device) => device.kind === "audioinput" && device.deviceId);
    setMicrophones(
      inputs.map((device, index) => ({
        deviceId: device.deviceId,
        label: device.label || `Microphone ${index + 1}`,
      })),
    );
    // Labels only appear once permission is granted, so their presence is the
    // one check that works in every browser, including those without the Permissions API.
    if (inputs.some((device) => device.label)) setAccess("granted");
  }, []);

  useEffect(() => {
    if (!canList()) return;
    const devices = navigator.mediaDevices;
    const load = () => void devices.enumerateDevices().then(apply);
    load();
    devices.addEventListener("devicechange", load);
    return () => devices.removeEventListener("devicechange", load);
  }, [apply]);

  async function requestAccess() {
    setAccess("requesting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      for (const track of stream.getTracks()) track.stop();
      apply(await navigator.mediaDevices.enumerateDevices());
      setAccess("granted");
    } catch {
      setAccess("denied");
    }
  }

  const granted = access === "granted";

  return (
    <div data-slot="mic-selector" className={cn("flex w-full flex-col gap-2", className)}>
      <span id={labelId} className="text-body-medium text-foreground">
        {label}
      </span>

      {granted ? (
        <Select
          value={value}
          onValueChange={(next) => {
            if (typeof next === "string") onValueChange?.(next);
          }}
          items={microphones.map((mic) => ({ value: mic.deviceId, label: mic.label }))}
          disabled={microphones.length === 0}
        >
          <SelectTrigger aria-labelledby={labelId}>
            <span className="flex min-w-0 items-center gap-2">
              <Mic aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              <SelectValue
                placeholder={microphones.length ? "Choose a microphone" : "No microphone found"}
              />
            </span>
          </SelectTrigger>
          <SelectContent>
            {microphones.map((mic) => (
              <SelectItem key={mic.deviceId} value={mic.deviceId}>
                {mic.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <div className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-2">
          {!supported ? (
            <p className="text-body-2-regular text-muted-foreground">
              This browser cannot list microphones.
            </p>
          ) : (
            <>
              <Button
                variant="secondary"
                leadingIcon={Mic}
                loading={access === "requesting"}
                onClick={requestAccess}
                aria-describedby={access === "denied" ? `${labelId}-denied` : undefined}
              >
                Allow microphone
              </Button>
              {access === "denied" ? (
                <p
                  id={`${labelId}-denied`}
                  role="alert"
                  className="text-body-2-regular text-destructive-strong"
                >
                  Access was blocked. Allow it from the address bar, then try again.
                </p>
              ) : (
                <p className="text-body-2-regular text-muted-foreground">
                  Needed to show your devices by name.
                </p>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
