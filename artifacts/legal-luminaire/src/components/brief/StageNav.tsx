import { cn } from "@/lib/utils";
import { STAGES, type StageId } from "@/lib/legal";
import type { BriefLang } from "@/lib/brief-store";
import { t } from "@/lib/brief-i18n";

interface StageNavProps {
  lang: BriefLang;
  value: StageId | "all";
  onChange: (s: StageId | "all") => void;
  counts?: Record<string, number>;
  allowAll?: boolean;
}

export function StageNav({ lang, value, onChange, counts, allowAll }: StageNavProps) {
  return (
    <ol
      className="flex flex-wrap items-center gap-y-2 text-sm"
      aria-label={t("stage", lang)}
    >
      {allowAll && (
        <li>
          <button
            type="button"
            onClick={() => onChange("all")}
            className={cn(
              "mr-3 rounded-full border px-3 py-1",
              value === "all"
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:border-primary",
            )}
          >
            {t("all", lang)}
          </button>
        </li>
      )}
      {STAGES.map((s, i) => (
        <li key={s.id} className="flex items-center">
          <button
            type="button"
            onClick={() => onChange(s.id)}
            className={cn(
              "flex items-center gap-2 rounded-full border px-3 py-1 transition-colors",
              value === s.id
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:border-primary",
            )}
          >
            <span className="font-mono text-xs opacity-70">{i + 1}</span>
            {s[lang]}
            {counts !== undefined && (
              <span className="font-mono text-xs opacity-70">
                ({counts[s.id] ?? 0})
              </span>
            )}
          </button>
          {i < STAGES.length - 1 && (
            <span className="mx-1 text-muted-foreground">→</span>
          )}
        </li>
      ))}
    </ol>
  );
}
