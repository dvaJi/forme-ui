import { FeatureVoting } from "./feature-voting";

export function FeatureVotingDemo() {
  return (
    <FeatureVoting
      sortByVotes
      className="w-full max-w-lg"
      defaultVoted={["api"]}
      features={[
        {
          id: "sso",
          title: "SAML single sign-on",
          description: "Sign in through Okta, Entra or Google Workspace.",
          votes: 86,
          status: { label: "Planned", variant: "brand" },
        },
        {
          id: "api",
          title: "A public API",
          description: "Read and write every record over REST.",
          votes: 142,
          status: { label: "In progress", variant: "warning" },
        },
        {
          id: "mobile",
          title: "Mobile app",
          votes: 57,
        },
        {
          id: "themes",
          title: "Custom themes",
          description: "Bring your own accent and type.",
          votes: 23,
          status: { label: "Shipped", variant: "success" },
        },
      ]}
    />
  );
}
