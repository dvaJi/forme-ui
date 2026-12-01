import {
  ColorPicker,
  ColorPickerAlpha,
  ColorPickerArea,
  ColorPickerChannels,
  ColorPickerContent,
  ColorPickerEyeDropper,
  ColorPickerHexInput,
  ColorPickerHue,
  ColorPickerPreset,
  ColorPickerPresets,
  ColorPickerSwatch,
  ColorPickerTrigger,
} from "./color-picker";

const PRESETS = [
  { value: "#3478f6", label: "Blue" },
  { value: "#8b5cf6", label: "Violet" },
  { value: "#ec4899", label: "Pink" },
  { value: "#ef4444", label: "Red" },
  { value: "#f59e0b", label: "Amber" },
  { value: "#10b981", label: "Emerald" },
];

export function ColorPickerDemo() {
  return (
    <div className="flex flex-col gap-6">
      <ColorPicker defaultValue="#ec4899" label="Accent colour">
        <ColorPickerTrigger />
        <ColorPickerContent>
          <ColorPickerArea />
          <div className="flex items-center gap-2">
            <ColorPickerHue />
            <ColorPickerAlpha />
            <ColorPickerEyeDropper />
          </div>
          <div className="flex items-center gap-2">
            <ColorPickerSwatch className="size-8" />
            <ColorPickerHexInput />
          </div>
          <ColorPickerChannels />
          <ColorPickerPresets>
            {PRESETS.map((preset) => (
              <ColorPickerPreset key={preset.value} value={preset.value} label={preset.label} />
            ))}
          </ColorPickerPresets>
        </ColorPickerContent>
      </ColorPicker>

      <ColorPicker defaultValue="#10b981" alpha={false} label="Opaque colour">
        <ColorPickerTrigger />
        <ColorPickerContent>
          <ColorPickerArea />
          <div className="flex items-center gap-2">
            <ColorPickerHue />
            <ColorPickerEyeDropper />
          </div>
          <div className="flex items-center gap-2">
            <ColorPickerSwatch className="size-8" />
            <ColorPickerHexInput />
          </div>
        </ColorPickerContent>
      </ColorPicker>
    </div>
  );
}
