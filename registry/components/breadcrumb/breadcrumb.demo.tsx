import { Breadcrumb } from "./breadcrumb";

export function BreadcrumbDemo() {
  return (
    <div className="flex flex-col gap-4">
      <Breadcrumb
        items={[
          { label: "Projects", href: "#" },
          { label: "forme-web", href: "#" },
          { label: "Settings" },
        ]}
      />
      <Breadcrumb
        items={[
          { label: "Acme", href: "#" },
          { label: "Billing", href: "#" },
          { label: "Invoices", href: "#" },
          { label: "INV-2041" },
        ]}
      />
    </div>
  );
}
