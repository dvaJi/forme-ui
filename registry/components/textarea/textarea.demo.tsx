import { Textarea } from "./textarea";

export function TextareaDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <Textarea
        label="Release notes"
        placeholder="What changed in this version?"
        description="Markdown is supported. The field grows as you write."
        maxLength={280}
        showCount
        defaultValue="Adds a calendar, a data table and stacked toasts."
      />
      <Textarea label="Feedback" error="Tell us a little more — at least 20 characters." />
    </div>
  );
}
