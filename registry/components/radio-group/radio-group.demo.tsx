import { Radio, RadioGroup } from "./radio-group";

export function RadioGroupDemo() {
  return (
    <div className="flex max-w-md flex-col gap-8">
      <RadioGroup defaultValue="daily" aria-label="Digest frequency">
        <Radio
          value="daily"
          label="Daily digest"
          description="One email each morning with everything from the previous day."
        />
        <Radio
          value="weekly"
          label="Weekly summary"
          description="Every Monday, grouped by project and ordered by activity."
        />
        <Radio
          value="never"
          label="Never"
          description="You can still read everything from the dashboard."
        />
      </RadioGroup>

      <RadioGroup defaultValue="yearly" className="flex-row flex-wrap gap-x-6 gap-y-3">
        <Radio value="monthly" label="Monthly — $12" />
        <Radio value="yearly" label="Yearly — $129" />
        <Radio value="lifetime" label="Lifetime — $199" disabled />
      </RadioGroup>
    </div>
  );
}
