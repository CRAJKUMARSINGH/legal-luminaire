import { cn } from "@/lib/utils";
import type { Tier } from "@/lib/legal";

const tierCls: Record<Tier, string> = {
  COURT_SAFE: "bg-tier-court-safe text-tier-court-safe-fg",
  VERIFIED:   "bg-tier-verified   text-tier-verified-fg",
  SECONDARY:  "bg-tier-secondary  text-tier-secondary-fg",
  PENDING:    "bg-tier-pending    text-tier-pending-fg",
};

export function TierBadge({ tier }: { tier: Tier }) {
  return (
    <span
      className={cn(
        "rounded px-2 py-0.5 font-mono text-[11px] font-semibold",
        tierCls[tier],
      )}
    >
      {tier}
    </span>
  );
}
