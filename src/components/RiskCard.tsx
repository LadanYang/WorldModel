import { AlertTriangle, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { translateConfidence, translateRiskLevel, translateTrend, useI18n } from "@/i18n";
import { confidenceBadgeVariant, riskBadgeVariant, trendMeta } from "@/lib/clinical";
import { cn } from "@/lib/utils";
import type { RiskWindow } from "@/types";

type RiskWindowItem = {
  label: string;
  risk: RiskWindow;
  muted?: boolean;
  note?: string;
};

type RiskCardProps = {
  title: string;
  windows: RiskWindowItem[];
  className?: string;
};

export function RiskCard({ title, windows, className }: RiskCardProps) {
  const { language, t } = useI18n();

  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {windows.map((item) => {
          const TrendIcon = trendMeta(item.risk.trend).icon;
          const trend = trendMeta(item.risk.trend);

          return (
            <div
              key={item.label}
              className={cn(
                "rounded-md border border-slate-200 bg-white p-3",
                item.muted && "bg-slate-50 text-slate-500 opacity-80",
              )}
            >
              <div className="mb-2 flex items-center justify-between gap-3">
                <div className="text-sm font-semibold">{item.label}</div>
                <div className={cn("flex items-center gap-1 text-xs font-medium", trend.className)}>
                  <TrendIcon className="h-3.5 w-3.5" />
                  {translateTrend(trend.label, language)}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={riskBadgeVariant(item.risk.level)}>{translateRiskLevel(item.risk.level, language)}</Badge>
                <span className="text-sm font-semibold text-slate-800">{t("approx")} {item.risk.interval}</span>
                <Badge variant={confidenceBadgeVariant(item.risk.confidence)}>
                  {t("confidence")}{language === "zh" ? "：" : ": "}{translateConfidence(item.risk.confidence, language)}
                </Badge>
              </div>
              {item.note ? (
                <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-700">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  {item.note}
                </div>
              ) : null}
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
