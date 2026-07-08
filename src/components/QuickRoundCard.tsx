import { CheckCircle2, ClipboardCheck, FlaskConical, LineChart, Stethoscope } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { translateConfidence, translateRiskLevel, translateTrend, useI18n } from "@/i18n";
import { attentionBadgeVariant, confidenceBadgeVariant, riskBadgeVariant, trendMeta } from "@/lib/clinical";
import { localizeClinicalJoin, localizeClinicalText } from "@/lib/localizeClinicalText";
import { cn } from "@/lib/utils";
import type { Patient, RiskWindow } from "@/types";

type QuickRoundCardProps = {
  patient: Patient;
  reviewed: boolean;
  onShowTimeline: () => void;
  onOpenSimulation: () => void;
  onToggleReviewed: () => void;
};

function InlineRisk({ label, risk, muted = false, note }: { label: string; risk: RiskWindow; muted?: boolean; note?: string }) {
  const { language, t } = useI18n();
  const trend = trendMeta(risk.trend);
  const TrendIcon = trend.icon;

  return (
    <div className={cn("rounded-md border border-slate-200 bg-white p-4", muted && "bg-slate-50 text-slate-500 opacity-80")}>
      <div className="mb-2 flex items-center justify-between">
        <div className="text-sm font-semibold">{label}</div>
        <span className={cn("inline-flex items-center gap-1 text-xs font-medium", trend.className)}>
          <TrendIcon className="h-3.5 w-3.5" />
          {translateTrend(trend.label, language)}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge variant={riskBadgeVariant(risk.level)}>{translateRiskLevel(risk.level, language)}</Badge>
        <span className="font-semibold">{t("approx")} {risk.interval}</span>
        <Badge variant={confidenceBadgeVariant(risk.confidence)}>{t("confidence")}{translateConfidence(risk.confidence, language)}</Badge>
      </div>
      {note ? <div className="mt-2 text-xs text-amber-700">{note}</div> : null}
    </div>
  );
}

export function QuickRoundCard({
  patient,
  reviewed,
  onShowTimeline,
  onOpenSimulation,
  onToggleReviewed,
}: QuickRoundCardProps) {
  const { language, t } = useI18n();

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Stethoscope className="h-5 w-5 text-primary" />
          {t("quickRoundCard")}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)_minmax(0,1fr)] gap-5">
          <section className="rounded-lg border border-sky-100 bg-sky-50/60 p-4">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-xs font-medium text-sky-700">{t("patientId")}</div>
                <div className="mt-1 text-2xl font-semibold text-slate-950">{patient.id}</div>
              </div>
              <Badge variant={attentionBadgeVariant(patient.attentionLevel)}>{t("attentionLevel")}：{translateRiskLevel(patient.attentionLevel, language)}</Badge>
            </div>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-slate-500">{language === "zh" ? "年龄" : "Age"}</dt>
                <dd className="mt-1 font-semibold">{patient.age}{t("ageUnit")}</dd>
              </div>
              <div>
                <dt className="text-slate-500">{language === "zh" ? "性别" : "Sex"}</dt>
                <dd className="mt-1 font-semibold">{patient.sex === "男" ? t("male") : t("female")}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-500">{t("majorDiagnosis")}</dt>
                <dd className="mt-1 flex flex-wrap gap-2">
                  {patient.diagnoses.map((diagnosis) => (
                    <Badge key={diagnosis} variant="secondary">
                      {localizeClinicalText(diagnosis, language)}
                    </Badge>
                  ))}
                </dd>
              </div>
              <div className="col-span-2">
                <dt className="text-slate-500">{t("comorbidities")}</dt>
                <dd className="mt-1 text-slate-800">{localizeClinicalJoin(patient.comorbidities, language)}</dd>
              </div>
              <div className="col-span-2">
                <dt className="mb-2 text-slate-500">{t("dataCompleteness")}</dt>
                <dd className="flex items-center gap-3">
                  <Progress value={patient.dataCompleteness} />
                  <span className="w-12 text-right font-semibold">{patient.dataCompleteness}%</span>
                </dd>
              </div>
            </dl>
          </section>

          <section className="space-y-3">
            <InlineRisk label={t("risk7d")} risk={patient.risk7d} />
            <InlineRisk label={t("risk30d")} risk={patient.risk30d} />
            <InlineRisk
              label={t("risk90d")}
              risk={patient.risk90d}
              muted
              note={t("longTermUncertainty")}
            />
          </section>

          <section className="flex flex-col justify-between gap-4">
            <div className="space-y-4">
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold">
                  <LineChart className="h-4 w-4 text-sky-600" />
                  {t("keyReasons")}
                </div>
                <ul className="space-y-2">
                  {patient.keyReasons.map((reason) => (
                    <li key={reason} className="rounded-md bg-sky-50 px-3 py-2 text-sm leading-6 text-sky-900">
                      {localizeClinicalText(reason, language)}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-800">
                  <FlaskConical className="h-4 w-4" />
                  {t("modelUncertainty")}
                </div>
                <ul className="space-y-2">
                  {patient.uncertainty.map((item) => (
                    <li key={item} className="rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm leading-6 text-amber-900">
                      {localizeClinicalText(item, language)}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2 xl:grid-cols-3">
              <Button
                type="button"
                variant="outline"
                onClick={onShowTimeline}
                className="h-auto min-h-9 w-full whitespace-normal px-2 py-2 text-center leading-tight"
              >
                <LineChart className="h-4 w-4" />
                <span className="min-w-0 break-words">{t("viewTimeline")}</span>
              </Button>
              <Button
                type="button"
                onClick={onOpenSimulation}
                className="h-auto min-h-9 w-full whitespace-normal px-2 py-2 text-center leading-tight"
              >
                <ClipboardCheck className="h-4 w-4" />
                <span className="min-w-0 break-words">{t("enterSimulation")}</span>
              </Button>
              <Button
                type="button"
                variant={reviewed ? "secondary" : "outline"}
                onClick={onToggleReviewed}
                className="h-auto min-h-9 w-full whitespace-normal px-2 py-2 text-center leading-tight"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span className="min-w-0 break-words">{reviewed ? t("reviewed") : t("clinicianReviewed")}</span>
              </Button>
            </div>
          </section>
        </div>
      </CardContent>
    </Card>
  );
}
