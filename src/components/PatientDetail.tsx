import { useState } from "react";
import { ArrowLeft, BarChart3, ClipboardCheck, LayoutDashboard, ListChecks, Microscope, Stethoscope } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ExplanationCard } from "@/components/ExplanationCard";
import { QuickRoundCard } from "@/components/QuickRoundCard";
import { RiskCard } from "@/components/RiskCard";
import { ScenarioSimulator } from "@/components/ScenarioSimulator";
import { Timeline } from "@/components/Timeline";
import { TrendChart } from "@/components/TrendChart";
import { UncertaintyCard } from "@/components/UncertaintyCard";
import { translateRiskLevel, useI18n } from "@/i18n";
import { attentionBadgeVariant } from "@/lib/clinical";
import { localizeClinicalText } from "@/lib/localizeClinicalText";
import type { DetailMode, Patient } from "@/types";

type PatientDetailProps = {
  patient: Patient;
  onBack: () => void;
};

function DeepAnalysis({ patient }: { patient: Patient }) {
  const { language, t } = useI18n();

  return (
    <div className="grid grid-cols-[minmax(300px,0.95fr)_minmax(430px,1.25fr)_minmax(340px,0.95fr)] gap-5">
      <Timeline events={patient.timeline} />

      <section className="space-y-5">
        <div className="grid grid-cols-2 gap-4">
          {patient.trends.map((trend, index) => (
            <TrendChart key={trend.label} trend={trend} index={index} />
          ))}
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <ListChecks className="h-4 w-4 text-primary" />
              {t("currentStateSummary")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-md bg-sky-50 px-4 py-3 text-sm leading-6 text-sky-950">
              {localizeClinicalText(patient.currentSummary, language)}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-md border border-slate-200 bg-white p-3">
                <div className="mb-2 text-xs font-semibold text-slate-500">{t("risingEvidence")}</div>
                <ul className="space-y-1 text-sm leading-6 text-slate-800">
                  {patient.keyReasons.slice(0, 3).map((reason) => (
                    <li key={reason}>{localizeClinicalText(reason, language)}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-md border border-slate-200 bg-white p-3">
                <div className="mb-2 text-xs font-semibold text-slate-500">{t("dataCompleteness")}</div>
                <div className="flex items-center gap-3">
                  <Progress value={patient.dataCompleteness} />
                  <span className="w-12 text-right text-sm font-semibold">{patient.dataCompleteness}%</span>
                </div>
                <div className="mt-3 text-xs leading-5 text-slate-500">{t("completenessHelp")}</div>
              </div>
            </div>
            <div className="rounded-md border border-amber-200 bg-amber-50 p-3">
              <div className="mb-2 text-xs font-semibold text-amber-800">{t("missingKeyData")}</div>
              <div className="flex flex-wrap gap-2">
                {patient.uncertainty.map((item) => (
                  <Badge key={item} variant="elevated">
                    {localizeClinicalText(item, language)}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      <section className="space-y-5">
        <RiskCard
          title={t("noInterventionPrediction")}
          windows={[
            { label: t("risk7d"), risk: patient.risk7d },
            { label: t("risk30d"), risk: patient.risk30d },
            { label: t("risk90d"), risk: patient.risk90d, muted: true, note: t("trendReferenceOnly") },
          ]}
        />
        <UncertaintyCard items={patient.uncertainty} />
        <ExplanationCard patient={patient} />
      </section>
    </div>
  );
}

export function PatientDetail({ patient, onBack }: PatientDetailProps) {
  const [mode, setMode] = useState<DetailMode>("quick");
  const [reviewed, setReviewed] = useState(false);
  const { t, language } = useI18n();

  return (
    <main className="clinical-grid min-h-screen px-8 py-7">
      <div className="mx-auto max-w-[1440px] space-y-5">
        <header className="flex items-center justify-between gap-5 rounded-lg border border-sky-100 bg-white px-5 py-4 shadow-clinical">
          <div className="flex items-center gap-4">
            <Button type="button" variant="outline" size="icon" onClick={onBack} aria-label={language === "zh" ? "返回队列" : "Back to cohort"}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <div className="mb-1 flex items-center gap-2">
                <Badge variant={attentionBadgeVariant(patient.attentionLevel)}>{t("attentionLevel")}：{translateRiskLevel(patient.attentionLevel, language)}</Badge>
                <Badge variant="secondary">{patient.id}</Badge>
                {reviewed ? <Badge variant="low">{t("clinicianReviewed")}</Badge> : null}
              </div>
              <h1 className="text-2xl font-semibold tracking-normal text-slate-950">
                {localizeClinicalText(patient.mainProblem, language)}
              </h1>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-3 text-right text-sm">
            <div>
              <div className="text-slate-500">{t("risk7d")}</div>
              <div className="font-semibold">{t("approx")} {patient.risk7d.interval}</div>
            </div>
            <div>
              <div className="text-slate-500">{t("risk30d")}</div>
              <div className="font-semibold">{t("approx")} {patient.risk30d.interval}</div>
            </div>
            <div className="text-slate-500">
              <div>{t("risk90d")}</div>
              <div className="font-semibold">{t("approx")} {patient.risk90d.interval}</div>
            </div>
          </div>
        </header>

        <Tabs value={mode} onValueChange={(value) => setMode(value as DetailMode)}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <TabsList className="h-auto flex-wrap justify-start">
              <TabsTrigger value="quick" className="h-9 whitespace-normal">
                <Stethoscope className="mr-2 h-4 w-4" />
                {t("quickRound")}
              </TabsTrigger>
              <TabsTrigger value="deep" className="h-9 whitespace-normal">
                <Microscope className="mr-2 h-4 w-4" />
                {t("deepAnalysis")}
              </TabsTrigger>
              <TabsTrigger value="simulate" className="h-9 whitespace-normal">
                <BarChart3 className="mr-2 h-4 w-4" />
                {t("scenarioSimulation")}
              </TabsTrigger>
            </TabsList>
            <div className="inline-flex items-center gap-2 rounded-md border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
              <LayoutDashboard className="h-3.5 w-3.5 text-primary" />
              {t("riskUncertaintyTogether")}
            </div>
          </div>

          <TabsContent value="quick">
            <QuickRoundCard
              patient={patient}
              reviewed={reviewed}
              onShowTimeline={() => setMode("deep")}
              onOpenSimulation={() => setMode("simulate")}
              onToggleReviewed={() => setReviewed((value) => !value)}
            />
          </TabsContent>

          <TabsContent value="deep">
            <DeepAnalysis patient={patient} />
          </TabsContent>

          <TabsContent value="simulate">
            <ScenarioSimulator patient={patient} />
          </TabsContent>
        </Tabs>

        <div className="rounded-lg border border-sky-100 bg-white px-4 py-3 text-sm text-slate-600 shadow-clinical">
          <ClipboardCheck className="mr-2 inline h-4 w-4 text-primary" />
          {t("currentPageMock")}
        </div>
      </div>
    </main>
  );
}
