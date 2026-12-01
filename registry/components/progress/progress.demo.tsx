import { Progress } from "./progress";

export function ProgressDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Progress value={70} label="Uploading assets" />
      <Progress value={100} label="Processing" />
      <Progress value={null} label="Waiting for the queue" />
    </div>
  );
}
