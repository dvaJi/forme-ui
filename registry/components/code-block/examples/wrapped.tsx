import { CodeBlock } from "../code-block";

// Long lines a reader needs to see whole — a command with flags, a signed
// URL — read better wrapped than scrolled sideways.
const command = `curl -X POST https://api.example.com/v1/invoices \\
  -H "Authorization: Bearer $EXAMPLE_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"customer":"cus_8f2k","plan":"business","prorate":true,"metadata":{"source":"upgrade-flow","campaign":"q3-annual-launch"}}'`;

export function WrappedExample() {
  return (
    <CodeBlock
      code={command}
      language="bash"
      filename="Create an invoice"
      wrap
      className="w-full max-w-xl"
    />
  );
}
