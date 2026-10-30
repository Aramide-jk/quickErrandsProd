import { Construction, Flame, ShieldCheck, Shirt } from "lucide-react";
import { BuyerPage } from "@/components/layout/buyer-page";
import { ButtonLink } from "@/components/ui/button";
import { routes } from "@/lib/routes";

export function GatedServicePage({ service }: { service: "gas" | "laundry" }) {
  const isGas = service === "gas";
  const Icon = isGas ? Flame : Shirt;
  return (
    <BuyerPage
      eyebrow={isGas ? "Safety-gated service" : "Later phase"}
      title={isGas ? "Cooking gas refill" : "Laundry & dry cleaning"}
      description={
        isGas
          ? "Cylinder collection and refill will open only after specialist eligibility, provider approval and safety operations are verified."
          : "Collection, cleaning and return delivery are planned after the core campus services are proven."
      }
    >
      <section className="mx-auto mt-8 max-w-2xl rounded-card border border-border bg-surface p-6 text-center shadow-card sm:p-10">
        <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-surface-brand-soft text-action">
          <Icon className="size-7" aria-hidden="true" />
        </span>
        <h2 className="mt-5 text-xl font-medium">
          {isGas
            ? "Activation checks in progress"
            : "Coming after the public MVP"}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-text-muted">
          {isGas
            ? "Gas work is never assigned to ordinary runners by default. Runners must opt in and be approved, and only authorized refill providers can participate. This preview intentionally cannot place an order."
            : "The future workflow will support provider selection, collection, cleaning status and return delivery without changing the shared order infrastructure."}
        </p>
        <div className="mt-6 grid gap-3 rounded-xl bg-surface-subtle p-4 text-left text-sm sm:grid-cols-2">
          <p className="flex gap-2">
            {isGas ? (
              <ShieldCheck className="size-5 shrink-0 text-action" />
            ) : (
              <Construction className="size-5 shrink-0 text-action" />
            )}
            {isGas
              ? "Specialist runner approval required"
              : "Provider workflow is being designed"}
          </p>
          <p className="flex gap-2">
            <ShieldCheck className="size-5 shrink-0 text-action" />
            {isGas
              ? "Approved station confirmation required"
              : "Shared payments and tracking later"}
          </p>
        </div>
        <ButtonLink href={routes.home} variant="secondary" className="mt-7">
          Return home
        </ButtonLink>
      </section>
    </BuyerPage>
  );
}
