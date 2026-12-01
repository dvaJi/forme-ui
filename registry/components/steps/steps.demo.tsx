import { Steps } from "./steps";

const onboarding = [
  { title: "Account", description: "Name and email" },
  { title: "Workspace", description: "Invite your team" },
  { title: "Billing", description: "Choose a plan" },
  { title: "Launch", description: "Deploy the first app" },
];

export function StepsDemo() {
  return (
    <div className="flex w-full flex-col gap-10">
      <Steps steps={onboarding} current={2} />
      <Steps
        orientation="vertical"
        current={1}
        steps={[
          { title: "Connect repository", description: "github.com/acme/web" },
          { title: "Configure build", description: "Detecting framework…" },
          { title: "Deploy" },
        ]}
      />
    </div>
  );
}
