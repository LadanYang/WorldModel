import { useMemo, useState } from "react";
import { AlertCircle, ArrowUp, DatabaseZap, Eye, Filter, HeartPulse, UserCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { translateConfidence, translateRiskLevel, translateTrend, useI18n } from "@/i18n";
import { attentionBadgeVariant, confidenceBadgeVariant, riskBadgeVariant, trendMeta } from "@/lib/clinical";
import { localizeClinicalText } from "@/lib/localizeClinicalText";
import { cn } from "@/lib/utils";
import type { Patient } from "@/types";

type PatientQueueProps = {
  patients: Patient[];
  onSelectPatient: (patient: Patient) => void;
};

const filters = ["全部", "冠心病", "心衰", "房颤", "胸痛", "风险上升", "数据不足"] as const;

const filterKeys: Record<(typeof filters)[number], string> = {
  全部: "all",
  冠心病: "coronaryDisease",
  心衰: "heartFailure",
  房颤: "atrialFibrillation",
  胸痛: "chestPain",
  风险上升: "risingRisk",
  数据不足: "dataInsufficient",
};

const statCards = [
  { label: "今日高关注患者", value: 12, icon: HeartPulse, color: "text-rose-600", bg: "bg-rose-50" },
  { label: "风险上升患者", value: 18, icon: ArrowUp, color: "text-amber-600", bg: "bg-amber-50" },
  { label: "数据不足患者", value: 7, icon: DatabaseZap, color: "text-sky-600", bg: "bg-sky-50" },
  { label: "待医生复核患者", value: 9, icon: UserCheck, color: "text-emerald-600", bg: "bg-emerald-50" },
];

function matchesFilter(patient: Patient, filter: (typeof filters)[number]) {
  const text = [patient.mainProblem, ...patient.diagnoses, ...patient.comorbidities].join(" ");

  if (filter === "全部") return true;
  if (filter === "风险上升") return patient.risk7d.trend === "上升" || patient.risk30d.trend === "上升";
  if (filter === "数据不足") return patient.dataCompleteness < 75;
  return text.includes(filter);
}

export function PatientQueue({ patients, onSelectPatient }: PatientQueueProps) {
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]>("全部");
  const { language, t } = useI18n();

  const filteredPatients = useMemo(
    () => patients.filter((patient) => matchesFilter(patient, activeFilter)),
    [activeFilter, patients],
  );

  return (
    <main className="clinical-grid min-h-screen px-8 py-7">
      <div className="mx-auto max-w-[1440px] space-y-6">
        <header className="flex items-start justify-between gap-6">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-md border border-sky-200 bg-white px-3 py-1 text-xs font-medium text-sky-700">
              <HeartPulse className="h-3.5 w-3.5" />
              Cardio Patient World Model Workbench
            </div>
            <h1 className="text-3xl font-semibold tracking-normal text-slate-950">{t("patientQueueWorkbench")}</h1>
            <p className="mt-2 text-sm text-slate-600">{t("queueSubtitle")}</p>
          </div>
          <div className="rounded-lg border border-sky-100 bg-white px-4 py-3 text-right shadow-clinical">
            <div className="text-xs text-slate-500">{t("sourceDataTime")}</div>
            <div className="mt-1 text-sm font-semibold text-slate-900">2026-06-14 08:30</div>
          </div>
        </header>

        <section className="grid grid-cols-4 gap-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;

            return (
              <Card key={stat.label}>
                <CardContent className="flex items-center justify-between p-5">
                  <div>
                    <div className="text-sm text-slate-500">
                      {stat.label === "今日高关注患者"
                        ? t("highAttentionToday")
                        : stat.label === "风险上升患者"
                          ? t("risingRisk")
                          : stat.label === "数据不足患者"
                            ? t("insufficientData")
                            : t("pendingReview")}
                    </div>
                    <div className="mt-2 text-3xl font-semibold text-slate-950">{stat.value}</div>
                  </div>
                  <div className={cn("rounded-lg p-3", stat.bg)}>
                    <Icon className={cn("h-6 w-6", stat.color)} />
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-primary" />
              {t("cohortFilter")}
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {filters.map((filter) => (
              <Button
                key={filter}
                type="button"
                variant={activeFilter === filter ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveFilter(filter)}
              >
                {t(filterKeys[filter])}
              </Button>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between pb-3">
            <CardTitle>{t("patientQueue")}</CardTitle>
            <div className="text-sm text-slate-500">{t("showing")} {filteredPatients.length} / {patients.length}</div>
          </CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("patientId")}</TableHead>
                  <TableHead>{t("ageSex")}</TableHead>
                  <TableHead>{t("mainCardioProblem")}</TableHead>
                  <TableHead>{t("attentionLevel")}</TableHead>
                  <TableHead>{t("risk30dInterval")}</TableHead>
                  <TableHead>{t("confidence")}</TableHead>
                  <TableHead>{t("trend")}</TableHead>
                  <TableHead>{t("attentionHint")}</TableHead>
                  <TableHead>{t("mainUncertainty")}</TableHead>
                  <TableHead className="text-right">{t("action")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPatients.map((patient) => {
                  const trend = trendMeta(patient.risk30d.trend);
                  const TrendIcon = trend.icon;

                  return (
                    <TableRow key={patient.id}>
                      <TableCell className="font-semibold text-slate-950">{patient.id}</TableCell>
                      <TableCell>{patient.age}{t("ageUnit")} / {patient.sex === "男" ? t("male") : t("female")}</TableCell>
                      <TableCell>
                        <div className="font-medium text-slate-900">{localizeClinicalText(patient.mainProblem, language)}</div>
                        <div className="mt-1 flex items-center gap-2">
                          <Progress value={patient.dataCompleteness} className="h-1.5 w-24" />
                          <span className="text-xs text-slate-500">{t("completeness")} {patient.dataCompleteness}%</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={attentionBadgeVariant(patient.attentionLevel)}>{translateRiskLevel(patient.attentionLevel, language)}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <Badge variant={riskBadgeVariant(patient.risk30d.level)} className="w-fit">
                            {translateRiskLevel(patient.risk30d.level, language)}
                          </Badge>
                          <span className="text-sm font-semibold">{t("approx")} {patient.risk30d.interval}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={confidenceBadgeVariant(patient.risk30d.confidence)}>
                          {translateConfidence(patient.risk30d.confidence, language)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <span className={cn("inline-flex items-center gap-1 font-medium", trend.className)}>
                          <TrendIcon className="h-4 w-4" />
                          {translateTrend(trend.label, language)}
                        </span>
                      </TableCell>
                      <TableCell className="max-w-[250px] text-sm leading-5 text-slate-700">
                        {localizeClinicalText(patient.attentionHint, language)}
                      </TableCell>
                      <TableCell className="max-w-[220px]">
                        <div className="inline-flex items-start gap-2 rounded-md bg-amber-50 px-2.5 py-2 text-xs leading-5 text-amber-900">
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          {localizeClinicalText(patient.uncertainty[0], language)}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button type="button" size="sm" onClick={() => onSelectPatient(patient)}>
                          <Eye className="h-4 w-4" />
                          {t("viewDetails")}
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
