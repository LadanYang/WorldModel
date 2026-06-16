import { GitCompareArrows } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { translateConfidence, translateTrend, useI18n } from "@/i18n";
import { confidenceBadgeVariant, trendMeta } from "@/lib/clinical";
import { localizeClinicalText } from "@/lib/localizeClinicalText";
import { cn } from "@/lib/utils";
import type { SimulationResult } from "@/types";

type SimulationComparisonProps = {
  result: SimulationResult;
};

export function SimulationComparison({ result }: SimulationComparisonProps) {
  const { language, t } = useI18n();
  const rows = [
    { label: language === "zh" ? "7天" : "7 days", before: result.before.risk7d, after: result.after.risk7d },
    { label: language === "zh" ? "30天" : "30 days", before: result.before.risk30d, after: result.after.risk30d },
    { label: language === "zh" ? "90天" : "90 days", before: result.before.risk90d, after: result.after.risk90d, muted: true },
  ];

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <GitCompareArrows className="h-4 w-4 text-primary" />
          {t("comparisonTitle")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("timeWindow")}</TableHead>
              <TableHead>{t("beforeRisk")}</TableHead>
              <TableHead>{t("afterRisk")}</TableHead>
              <TableHead>{t("confidence")}</TableHead>
              <TableHead>{t("stateDirection")}</TableHead>
              <TableHead>{t("uncertainty")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const trend = trendMeta(row.after.trend);
              const TrendIcon = trend.icon;

              return (
                <TableRow key={row.label} className={cn(row.muted && "bg-slate-50 text-slate-500 opacity-80")}>
                  <TableCell className="font-semibold">
                    {row.label}
                    {row.muted ? <div className="text-xs font-normal text-amber-700">{t("trendReferenceOnly")}</div> : null}
                  </TableCell>
                  <TableCell>{row.before.interval}</TableCell>
                  <TableCell>{row.after.interval}</TableCell>
                  <TableCell>
                    <Badge variant={confidenceBadgeVariant(row.after.confidence)}>{translateConfidence(row.after.confidence, language)}</Badge>
                  </TableCell>
                  <TableCell>
                    <span className={cn("inline-flex items-center gap-1 text-sm font-medium", trend.className)}>
                      <TrendIcon className="h-3.5 w-3.5" />
                      {translateTrend(trend.label, language)}
                    </span>
                  </TableCell>
                  <TableCell className="max-w-[260px] text-xs leading-5">
                    {row.muted
                      ? language === "zh"
                        ? "长期窗口状态漂移更高，需结合后续数据复核"
                        : "Long-horizon state drift is higher and should be reviewed with follow-up data."
                      : localizeClinicalText(result.uncertainty[0], language)}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
